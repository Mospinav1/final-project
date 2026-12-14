# Example: git blob SHA in Node equals `git hash-object`
Run on 2026-12-14 in the sandbox. Real output. Use this to check, before Approve, that a file still has the
blob SHA (Contents API `sha` field) the diff was built from.

```
$ printf 'hello\n' > h.txt
$ git hash-object h.txt
ce013625030ba8dba906f756967f9e9ca394464a
$ node -e 'const c=require("fs").readFileSync(process.argv[1]);console.log(require("crypto").createHash("sha1").update(Buffer.concat([Buffer.from("blob "+c.length+"\0"),c])).digest("hex"))' h.txt
ce013625030ba8dba906f756967f9e9ca394464a
```

Formula: sha1("blob " + byteLength + "\0" + bytes). Use the byte length (Buffer), not the JS string length.
