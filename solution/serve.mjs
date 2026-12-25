import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
export async function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    try {
      if (!/^[\w-]+\.(html|js|md|txt)$/.test(name)) throw Error()
      const file = await readFile('dist/' + name)
      res.writeHead(200, {
        'Content-Type':
          (name.endsWith('js')
            ? 'text/javascript'
            : name.endsWith('html')
              ? 'text/html'
              : 'text/plain') + ';charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(file)
    } catch {
      res.writeHead(404)
      res.end()
    }
  })
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  return { server, url: 'http://127.0.0.1:' + server.address().port }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log((await serve(Number(process.env.PORT || 35084))).url)
