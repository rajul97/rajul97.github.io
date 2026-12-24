"""Photo cutout and depth map for the portrait. Run from a folder holding me.png, fl.task (face landmarker) and seg.tflite (selfie multiclass) from Google MediaPipe."""
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
im=cv2.cvtColor(cv2.imread('me.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2BGR)
H,W=im.shape[:2]
# ring: near-white thin pixels near fitted circle
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); white=((hsv[...,1]<45)&(hsv[...,2]>225)).astype(np.uint8)
ys,xs=np.nonzero(white); best=None; rng=np.random.default_rng(0)
for _ in range(6000):
    i=rng.integers(0,len(xs),3); A=np.c_[2*xs[i],2*ys[i],np.ones(3)]
    try: c=np.linalg.solve(A,xs[i]**2.+ys[i]**2.)
    except Exception: continue
    r=np.sqrt(max(c[2]+c[0]**2+c[1]**2,0))
    if not 200<r<330: continue
    n=(abs(np.hypot(xs-c[0],ys-c[1])-r)<1.5).sum()
    if best is None or n>best[0]: best=(n,c[0],c[1],r)
print('ring',best)
_,cx,cy,r=best
yy,xx=np.mgrid[:H,:W]; dist=np.hypot(xx-cx,yy-cy)
np.save('ring.npy',np.array([cx,cy,r]))
opt=V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path='seg.tflite'),output_confidence_masks=True)
mpim=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB).copy())
with V.ImageSegmenter.create_from_options(opt) as s: bg=s.segment(mpim).confidence_masks[0].numpy_view().squeeze().copy()
np.save('bg.npy',bg)
o=V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='fl.task'),num_faces=1)
with V.FaceLandmarker.create_from_options(o) as f: L=f.detect(mpim).face_landmarks[0]
np.save('lm.npy',np.array([[l.x*W,l.y*H,l.z*W] for l in L]))
print(len(L)); cv2.imwrite('dbg.png',np.hstack([im,cv2.cvtColor((255*(1-bg)).astype(np.uint8),cv2.COLOR_GRAY2BGR)]))
print('bg colour in ring', im[230,60], im[120,420], 'outside', im[20,20], im[470,515], im[460,30], im[300,515])
import cv2, numpy as np
from scipy.interpolate import griddata
from scipy.ndimage import gaussian_filter, distance_transform_edt as edt
im=cv2.cvtColor(cv2.imread('me.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2BGR)[:, :503]; bg=np.load('bg.npy')[:, :503]; lm=np.load('lm.npy'); cx,cy,r=np.load('ring.npy')
H,W=im.shape[:2]; yy,xx=np.mgrid[:H,:W]; d=abs(np.hypot(xx-cx,yy-cy)-r)
hull=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(hull,cv2.convexHull(lm[:,:2].astype(np.int32)),1)
ring=((d<4.2)&(hull==0)).astype(np.uint8)
out=np.hypot(xx-cx,yy-cy)>r
im=np.where(out[...,None],np.clip(im/.598,0,255),im).astype(np.uint8)   # undo the 60% dimming outside the circle
clean=cv2.inpaint(im,ring,4,cv2.INPAINT_TELEA)
# matte: soft-segmenter alpha refined by distance from the two flat background blues
f=clean.astype(float); c1=np.array([127,92,72.]); c2=c1
dc=np.minimum(np.linalg.norm(f-c1,axis=2),np.where(np.hypot(xx-cx,yy-cy)>r-4,np.linalg.norm(f-c2,axis=2),999))
seg=1-gaussian_filter(bg,1.2); key=np.clip((dc-10)/28,0,1)
inner=cv2.erode((seg>.6).astype(np.uint8),np.ones((9,9)))
a=np.where(inner>0,1,np.where(seg>.12,key*np.clip(seg*1.8,0,1),0))
a[(yy>400)&(xx<130)]=np.minimum(a,np.clip((seg-.45)/.3,0,1))[(yy>400)&(xx<130)]
a[(yy<26)&(d<5)&(seg<.75)]=0; a=np.where(yy<30,a*np.clip((seg-.5)/.3,0,1),a)
a=np.clip((gaussian_filter(a,.8)-.25)/.65,0,1)
# colour bleed: rebuild edge colour from inside
solid=(cv2.erode((a>.95).astype(np.uint8),np.ones((3,3)))>0); idx=edt(~solid,return_distances=False,return_indices=True)
near=clean[idx[0],idx[1]]; col=np.where(solid[...,None],clean,near)
S=2; col=cv2.resize(col.astype(np.uint8),None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4); A=cv2.resize(a.astype(np.float32),None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC).clip(0,1)
h,w=A.shape; Y,X=np.mgrid[:h,:w]
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
A=A*sm((h-Y)/170.)*sm((w-X)/110.)*sm(X/60.)
PAD=130
col=cv2.copyMakeBorder(col,PAD,0,0,0,cv2.BORDER_REPLICATE); A=cv2.copyMakeBorder(A,PAD,0,0,0,cv2.BORDER_CONSTANT)
cv2.imwrite('cut.png',np.dstack([col,(A*255).astype(np.uint8)]))
# depth
sil=a>.5; inside=edt(sil); base=np.sqrt(np.clip(inside/95,0,1)); base=base*.80
z=-lm[:,2]; g=griddata(lm[:,:2],z,(xx,yy),method='linear'); m=~np.isnan(g); zn=(g-np.nanmin(z))/(z.max()-z.min())
D=base.copy(); wgt=np.clip(edt(m)/46,0,1); D=np.where(m,base*(1-wgt)+(.42+.58*np.nan_to_num(zn))*wgt,base); D=gaussian_filter(D,5)*np.clip(gaussian_filter(a,1.5),0,1)
D=cv2.resize((D/D.max()*255).astype(np.uint8),(w,h),interpolation=cv2.INTER_CUBIC); D=cv2.GaussianBlur(D,(0,0),3); D=cv2.copyMakeBorder(D,PAD,0,0,0,cv2.BORDER_CONSTANT); h+=PAD; cv2.imwrite('depth.png',D)
k=np.full((h,w,3),(16,15,14),float); al=(A)[...,None]; o=col*al+k*(1-al)
cv2.imwrite('dbg.png',np.hstack([o.astype(np.uint8),cv2.cvtColor(D,cv2.COLOR_GRAY2BGR)]))
