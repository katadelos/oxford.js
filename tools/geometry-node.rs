//! Synchronous Node-API boundary. The caller owns every input and output.
//! Never borrow a shared array or hold a slice across a call back into JS.
use std::{
    ffi::{c_char, c_void},
    ptr::{null, null_mut},
    slice,
};

type Handle = *mut c_void;
type Callback = unsafe extern "C" fn(Handle, Handle) -> Handle;
extern "C" {
    fn napi_get_cb_info(
        env: Handle,
        info: Handle,
        len: *mut usize,
        argv: *mut Handle,
        this: *mut Handle,
        data: *mut Handle,
    ) -> i32;
    fn napi_get_typedarray_info(
        env: Handle,
        value: Handle,
        kind: *mut i32,
        len: *mut usize,
        data: *mut Handle,
        buffer: *mut Handle,
        offset: *mut usize,
    ) -> i32;
    fn napi_is_arraybuffer(env: Handle, value: Handle, result: *mut bool) -> i32;
    fn napi_create_arraybuffer(
        env: Handle,
        len: usize,
        data: *mut Handle,
        result: *mut Handle,
    ) -> i32;
    fn napi_get_null(env: Handle, result: *mut Handle) -> i32;
    fn napi_create_function(
        env: Handle,
        name: *const c_char,
        len: usize,
        cb: Callback,
        data: Handle,
        result: *mut Handle,
    ) -> i32;
    fn napi_set_named_property(
        env: Handle,
        exports: Handle,
        name: *const c_char,
        value: Handle,
    ) -> i32;
    fn napi_throw_error(env: Handle, code: *const c_char, message: *const c_char) -> i32;
}

pub enum Column<'a> {
    Double(&'a [f64]),
    Float(&'a [u32]),
    Short(&'a [u16]),
    Word(&'a [u32]),
    Byte(&'a [u8]),
}

impl Column<'_> {
    pub fn doubles(&self) -> Result<&[f64], &'static str> {
        match self {
            Self::Double(p) => Ok(p),
            _ => Err("Expected Float64Array"),
        }
    }
    pub fn floats(&self) -> Result<&[u32], &'static str> {
        match self {
            Self::Float(p) => Ok(p),
            _ => Err("Expected Float32Array"),
        }
    }
    pub fn words(&self) -> Result<&[u32], &'static str> {
        match self {
            Self::Word(p) => Ok(p),
            _ => Err("Expected Uint32Array"),
        }
    }
    pub fn len(&self) -> usize {
        match self {
            Self::Double(p) => p.len(),
            Self::Short(p) => p.len(),
            Self::Word(p) | Self::Float(p) => p.len(),
            Self::Byte(p) => p.len(),
        }
    }
    pub fn id(&self, i: usize) -> usize {
        match self {
            Self::Short(p) => p[i] as usize,
            Self::Word(p) => p[i] as usize,
            Self::Byte(p) => p[i] as usize,
            _ => panic!("Expected integer indices"),
        }
    }
}

// Node keeps arguments rooted for the lifetime of this callback. The
// typed-array discriminants fix alignment and element width. A detached
// or empty view may have a null data pointer.
unsafe fn column<'a>(env: Handle, value: Handle) -> Result<Column<'a>, &'static str> {
    let (mut kind, mut len, mut data, mut backing, mut owned) =
        (0, 0, null_mut(), null_mut(), false);
    if napi_get_typedarray_info(
        env,
        value,
        &mut kind,
        &mut len,
        &mut data,
        &mut backing,
        null_mut(),
    ) != 0
        || napi_is_arraybuffer(env, backing, &mut owned) != 0
        || !owned
        || (len != 0 && data.is_null())
    {
        return Err("Expected private typed array");
    }
    macro_rules! view {
        ($ty:ty) => {
            if len == 0 {
                &[]
            } else if data.cast::<$ty>().is_aligned()
                && len <= isize::MAX as usize / size_of::<$ty>()
            {
                slice::from_raw_parts(data.cast::<$ty>(), len)
            } else {
                return Err("Invalid geometry buffer");
            }
        };
    }
    Ok(match kind {
        1 => Column::Byte(view!(u8)),
        4 => Column::Short(view!(u16)),
        6 => Column::Word(view!(u32)),
        7 => Column::Float(view!(u32)),
        8 => Column::Double(view!(f64)),
        _ => return Err("Unsupported geometry column"),
    })
}

type Kernel<const N: usize> = fn(&[Column; N]) -> Result<Option<Vec<u32>>, &'static str>;

unsafe fn call<const N: usize>(env: Handle, info: Handle, kernel: Kernel<N>) -> Handle {
    let result = std::panic::catch_unwind(|| {
        let mut args = [null_mut(); N];
        let mut count = N;
        if napi_get_cb_info(
            env,
            info,
            &mut count,
            args.as_mut_ptr(),
            null_mut(),
            null_mut(),
        ) != 0
            || count != N
        {
            return Err("Missing geometry columns");
        }
        let mut columns = [const { Column::Byte(&[]) }; N];
        for (slot, arg) in columns.iter_mut().zip(args) {
            *slot = column(env, arg)?;
        }
        kernel(&columns)
    })
    .unwrap_or(Err("Invalid geometry index"));
    let mut output = null_mut();
    match result {
        Err(error) => {
            let message = std::ffi::CString::new(error).unwrap();
            napi_throw_error(env, null(), message.as_ptr());
        }
        Ok(None) => {
            napi_get_null(env, &mut output);
        }
        Ok(Some(words)) => {
            let mut data = null_mut();
            if napi_create_arraybuffer(env, words.len() * 4, &mut data, &mut output) != 0 {
                napi_throw_error(env, null(), c"Cannot allocate geometry".as_ptr());
                return null_mut();
            }
            if !words.is_empty() {
                std::ptr::copy_nonoverlapping(words.as_ptr(), data.cast(), words.len());
            }
        }
    }
    output
}

#[no_mangle]
pub unsafe extern "C" fn napi_register_module_v1(env: Handle, exports: Handle) -> Handle {
    macro_rules! invoke {
        ($kernel:path) => {{
            unsafe extern "C" fn invoke(env: Handle, info: Handle) -> Handle {
                call(env, info, $kernel)
            }
            invoke as Callback
        }};
    }
    for (name, cb) in [
        (c"normals", invoke!(crate::normals)),
        (c"weld", invoke!(crate::weld)),
        (c"aerial", invoke!(crate::aerial::aerial)),
        (c"frontage", invoke!(crate::frontage::bake)),
    ] {
        let mut function = null_mut();
        if napi_create_function(
            env,
            name.as_ptr(),
            name.to_bytes().len(),
            cb,
            null_mut(),
            &mut function,
        ) != 0
            || napi_set_named_property(env, exports, name.as_ptr(), function) != 0
        {
            napi_throw_error(env, null(), c"Cannot register street geometry".as_ptr());
            return null_mut();
        }
    }
    exports
}
