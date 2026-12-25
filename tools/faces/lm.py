import mediapipe as mp,json,numpy as np,cv2
from mediapipe.tasks import python as P;from mediapipe.tasks.python import vision as V
D=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='/tmp/mp/face.task'),num_faces=1,min_face_detection_confidence=.15,min_face_presence_confidence=.15))
M=json.load(open('/tmp/w/fc/meta.json'));out={};miss=[]
for n,m in M.items():
    im=cv2.imread(f'/tmp/w/fc/{n}.jpg');r=D.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)))
    if not r.face_landmarks: miss.append(n);continue
    out[n]=[[p.x*1020,p.y*1020] for p in r.face_landmarks[0]]
json.dump(out,open('/tmp/w/fc/lm.json','w'));print('missing',miss)
