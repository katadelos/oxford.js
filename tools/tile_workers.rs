use crate::{tiles, Compressor};
use std::io::{self, BufRead, Read, Write};
use std::{panic, process, thread};

// Reading a complete frame takes the stdin lock. Packing and compression
// run outside both locks, so there is at most one live request per worker.
fn worker() -> io::Result<()> {
    // Street pages spend most of their cold build time in the deepest
    // match search. Keep level 12 for the separate survey archive recipe.
    let mut street = Compressor::new(10)?;
    let mut survey = Compressor::new(12)?;
    let mut request = Vec::new();
    let mut packed = Vec::new();
    let mut header = [0; 12];
    loop {
        {
            let mut input = io::stdin().lock();
            if input.fill_buf()?.is_empty() {
                return Ok(());
            }
            input.read_exact(&mut header)?;
            let len = u32::from_le_bytes(header[4..8].try_into().unwrap());
            if len == 0 && header[8] == 0 {
                return Err(io::Error::new(
                    io::ErrorKind::InvalidData,
                    "Invalid street length",
                ));
            }
            request.clear();
            if input.take(u64::from(len)).read_to_end(&mut request)? != len as usize {
                return Err(io::Error::new(
                    io::ErrorKind::UnexpectedEof,
                    "Truncated street",
                ));
            }
        }
        // Survey rasters and lighting strips already have their wire
        // layout. Share the same pool without applying geometry packing.
        let (data, adjustment) = if header[8] == 1 {
            (survey.gzip(&request)?, 0)
        } else {
            packed.clear();
            let adjustment = tiles::pack(&request, &mut packed)?;
            (street.gzip(&packed)?, adjustment)
        };
        let size = u32::try_from(data.len()).map_err(|_| io::Error::other("Oversized street"))?;
        // Retain the request ID in the first four bytes. Replies may finish
        // out of order, and the host may wait for one before sending more.
        header[4..8].copy_from_slice(&size.to_le_bytes());
        header[8..].copy_from_slice(&adjustment.to_le_bytes());
        let mut out = io::stdout().lock();
        out.write_all(&header)?;
        out.write_all(data)?;
        out.flush()?;
    }
}

pub fn compile() -> io::Result<()> {
    let workers = std::env::args()
        .nth(2)
        .and_then(|n| n.parse::<usize>().ok())
        .filter(|n| (1..=12).contains(n))
        .ok_or_else(|| io::Error::other("Expected 1 to 12 street workers"))?;
    thread::scope(|scope| {
        for _ in 0..workers {
            scope.spawn(|| {
                // Another reader can be waiting indefinitely for a request
                // while the host waits for the failed one. Close both pipes.
                match panic::catch_unwind(worker) {
                    Ok(Ok(())) => return,
                    Ok(Err(error)) => eprintln!("Street compiler failed: {error}"),
                    Err(_) => {} // The panic hook already printed the failure.
                }
                process::exit(1);
            });
        }
    });
    Ok(())
}
