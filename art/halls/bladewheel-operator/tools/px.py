"""Tiny client for the project's own PixelLab MCP server (the key is filled in by the network)."""
import json,subprocess,re,os,sys,time
URL='https://api.pixellab.ai/mcp'; H=['-H','Authorization: Bearer filled-in-by-the-network','-H','Content-Type: application/json','-H','Accept: application/json, text/event-stream']
SID=None
def _post(body):
    global SID
    h=list(H)+(['-H','Mcp-Session-Id: '+SID] if SID else [])
    r=subprocess.run(['curl','-sS','-m','300','-D','/tmp/claude-0/s/340206353976/scratchpad/bw/hdr','-X','POST',URL,*h,'--data-binary','@-'],input=json.dumps(body),capture_output=True,text=True)
    hd=open('/tmp/claude-0/s/340206353976/scratchpad/bw/hdr').read(); m=re.search(r'mcp-session-id: (\S+)',hd,re.I)
    if m: SID=m.group(1)
    t=r.stdout
    if 'data:' in t[:400]: t=[l[5:].strip() for l in t.splitlines() if l.startswith('data:')][-1]
    if not t: return {'raw':hd+r.stderr}
    try: return json.loads(t)
    except Exception: return {'raw':t[:800]}
def init():
    _post({'jsonrpc':'2.0','id':1,'method':'initialize','params':{'protocolVersion':'2025-03-26','capabilities':{},'clientInfo':{'name':'mcp-client','version':'1'}}})
    _post({'jsonrpc':'2.0','method':'notifications/initialized'})
def call(tool,**a):
    if SID is None: init()
    r=_post({'jsonrpc':'2.0','id':int(time.time()*1000)%10**9,'method':'tools/call','params':{'name':tool,'arguments':a}})
    try: return '\n'.join(c.get('text','<%s>'%c['type']) for c in r['result']['content'])
    except Exception: return 'ERR '+json.dumps(r)[:800]
_up=None
def upload(path):
    global _up
    if not _up: _up=re.search(r'https://\S+/uploads/[^\s"]+',call('get_upload_url')).group(0)
    r=subprocess.run(['curl','-sS','-F','file=@'+path,_up],capture_output=True,text=True).stdout
    return json.loads(r)['ref']
if __name__=='__main__': print(call('get_balance'))
