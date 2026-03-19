import fs from "fs/promises"
let a = await fs.readFile("harry2.txt")
let b = await fs.appendFile("harry2.txt","\n\n\n\nthis is amazing promise")
console.log(a.toString(),b)