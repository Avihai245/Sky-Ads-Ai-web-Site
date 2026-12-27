# Cuts the opening film (wide, and tall for phones) from the brand clips, with a loop that has no seam. Run in the folder of the clips: cut.py l | cut.py p
import subprocess,sys
# name, start, length, crop centre for phones: from, to
C=[('paris',.7,4.3,.5,.47),('paris2',.5,4.3,.86,.5),('ny2',.4,3.2,.5,.52),('crowd',.6,4.2,.56,.56),('tokyo',.9,4.1,.52,.5),('telaviv',.5,4.5,.42,.56)]; X=.4
def cut(out,port):
    a=['ffmpeg','-v','error','-y']; f=''
    for n,s,d,*_ in C+[C[0]]: a+=['-ss',str(s),'-t',str(d if len(a)<40 else X+.05),'-i',n+'.mp4']
    n=len(C)
    for i,(_,s,d,p,q) in enumerate(C+[C[0]]):
        pan=f"crop=432:720:x='max(0,min(848,1280*({p}+({q}-{p})*min(1,t/{d}))-216))':y=0,scale=648:1080:flags=lanczos," if port else ''
        f+=f'[{i}:v]settb=AVTB,setpts=PTS-STARTPTS,fps=24,{pan}setsar=1,format=yuv420p[v{i}];'
    off=0; pv='v0'
    for i in range(1,n+1): off+=C[i-1][2]-X; f+=f'[{pv}][v{i}]xfade=transition=fade:duration={X}:offset={off:.3f}[V{i}];'; pv=f'V{i}'
    # the last dissolve goes into the opening shot: cut there, so the loop has no seam
    f+=f'[{pv}]trim={X}:{off+X:.3f},setpts=PTS-STARTPTS[o]'
    subprocess.run(a+['-filter_complex',f,'-map','[o]','-an','-c:v','libx264','-crf','12','-preset','veryfast',out],check=True); print(out,off)
cut('bg-l.mp4',0) if sys.argv[1]=='l' else cut('bg-p.mp4',1)
