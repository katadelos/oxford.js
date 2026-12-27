// A form is independent of a tree's address. Placement and competition
// still run for every stand, including trees that share a growth seed.
let library
export function useTreeLibrary(stock){library=stock}
export function treeForm(family,key,grow){
  return library?library.get(family,key,grow):grow()
}
