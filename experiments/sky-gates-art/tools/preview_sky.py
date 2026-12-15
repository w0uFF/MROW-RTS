from PIL import Image,ImageChops,ImageDraw,ImageFont
from pathlib import Path
art={}
font="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def draw(scene):
    im=Image.new("RGBA",(960,540),(15,30,35,255))
    for line in Path(scene).read_text().splitlines():
        x,y,w,h,r,g,b,a,i,k,t=line.split("\t")
        x,y,w,h,r,g,b,a,k=map(float,(x,y,w,h,r,g,b,a,k))
        color=tuple(round(max(0,min(1,q))*255) for q in (r,g,b,a))
        y=540-y
        if i!="-":
            src=art.setdefault(i,Image.open("art/"+i+".png").convert("RGBA"))
            img=src.resize((max(1,round(w)),max(1,round(h))),Image.Resampling.LANCZOS)
            img=ImageChops.multiply(img,Image.new("RGBA",img.size,color))
            layer=Image.new("RGBA",im.size)
            layer.paste(img,(round(x-w/2),round(y-h/2)))
            im=Image.alpha_composite(im,layer)
        elif w>0 and h>0:
            lay=Image.new("RGBA",im.size); d=ImageDraw.Draw(lay)
            d.rectangle((x-w/2,y-h/2,x+w/2,y+h/2),fill=color)
            im=Image.alpha_composite(im,lay)
        elif t!="-":
            ImageDraw.Draw(im).text((x,y),t,font=ImageFont.truetype(font,max(9,round(k*27))),fill=color,anchor="mm")
    return im.convert("RGB")
draw("scene.tsv").save("Sky-Gates-Kenney.png",optimize=True)
