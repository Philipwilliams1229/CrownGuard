import subprocess, zlib, struct, numpy as np
def read(p):
    w,h = map(int, subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip().split(","))
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","rawvideo","-pix_fmt","rgba","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(h,w,4).copy()
def write(p,a):
    a=np.ascontiguousarray(a.astype(np.uint8)); h,w=a.shape[:2]
    raw=b"".join(b"\x00"+a[y].tobytes() for y in range(h))
    def ch(t,d): return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)
    open(p,"wb").write(b"\x89PNG\r\n\x1a\n"+ch(b"IHDR",struct.pack(">IIBBBBB",w,h,8,6,0,0,0))+ch(b"IDAT",zlib.compress(raw,9))+ch(b"IEND",b""))
