"""Draws diagrams/*.mmd into public/media/plan/*.svg. Run it, open the address it prints, wait for "done"."""
import http.server, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = """<!doctype html><meta charset=utf-8><body style="background:#0d1117;color:#fff"><p id=s>drawing</p><script type=module>
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.esm.min.mjs';
mermaid.initialize({startOnLoad:false,theme:'base',htmlLabels:false,flowchart:{htmlLabels:false,useMaxWidth:false,nodeSpacing:36,rankSpacing:44,wrappingWidth:300},
 themeCSS:'.edgeLabel rect,.edgeLabel .background{opacity:1;fill:#0a0e14}',
 fontFamily:'Arial, Helvetica, sans-serif',
 themeVariables:{darkMode:true,fontSize:'16px',background:'#0d1117',primaryColor:'#161b22',primaryTextColor:'#f0f6fc',primaryBorderColor:'#4db2ff',lineColor:'#8fa3b8',
 clusterBkg:'#10151c',clusterBorder:'#3a4654',titleColor:'#ffb454',edgeLabelBackground:'#0a0e14',tertiaryTextColor:'#c9d1d9',textColor:'#c9d1d9'}});
const all=JSON.parse(document.getElementById('d').textContent);
for(const [name,text] of Object.entries(all)){
 const {svg}=await mermaid.render('m-'+name,text+'\\n  classDef planned stroke-dasharray:6 5,stroke:#ffb454');
 document.body.insertAdjacentHTML('beforeend',svg);
 const drawn=document.body.lastElementChild;
 // A group's title goes to its right corner, where no arrow crosses it.
 for(const label of drawn.querySelectorAll('.cluster-label')){
  const box=label.parentNode.querySelector('rect').getBBox(), text=label.getBBox();
  label.setAttribute('transform',`translate(${box.x+box.width-text.width-text.x-12}, ${box.y+2-text.y})`);
 }
 await fetch('/'+name,{method:'POST',body:new XMLSerializer().serializeToString(drawn)});
}
s.textContent='done';</script>"""

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        source = {p.stem: p.read_text(encoding="utf-8") for p in sorted((ROOT / "diagrams").glob("*.mmd"))}
        data = json.dumps(source).replace("</", "<\\/")
        body = PAGE.replace("<script type=module>", f"<script type=application/json id=d>{data}</script><script type=module>").encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        name = pathlib.PurePosixPath(self.path).name
        svg = self.rfile.read(int(self.headers["Content-Length"])).decode("utf-8")
        if (ROOT / "diagrams" / f"{name}.mmd").exists():
            (ROOT / "public/media/plan" / f"{name}.svg").write_bytes(svg.replace("<br>", "<br/>").encode("utf-8"))
        self.send_response(204)
        self.end_headers()

if __name__ == "__main__":
    print("http://127.0.0.1:4331", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", 4331), Handler).serve_forever()
