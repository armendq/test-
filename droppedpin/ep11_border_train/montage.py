import sys
from PIL import Image
name=sys.argv[1]; files=sys.argv[2:]; tw,th=540,960; cols=min(4,len(files)); rows=(len(files)+cols-1)//cols
im=Image.new('RGB',(cols*(tw+6),rows*(th+6)),'white')
for i,f in enumerate(files):
    a=Image.open(f).resize((tw,th),Image.LANCZOS); im.paste(a,((i%cols)*(tw+6),(i//cols)*(th+6)))
im.save(name,quality=88)
