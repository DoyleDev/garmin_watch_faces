"""Finer 260-unit raster for the AMOLED landscape. Layout uses 130 design units."""
from random import Random
from PIL import Image, ImageDraw


class FinePen:
    def __init__(self, image):
        self.draw=ImageDraw.Draw(image)

    def rectangle(self, box, fill):
        x,y,u,v=box
        self.draw.rectangle((2*x,2*y,2*u+1,2*v+1),fill)

    def ellipse(self,box,fill):
        x,y,u,v=box
        self.draw.ellipse((2*x,2*y,2*u+1,2*v+1),fill)

    def point(self,pt,fill):
        x,y=pt
        self.draw.point((2*x+1,2*y+1),fill)

    def line(self,pts,fill,width=1):
        if isinstance(pts[0],tuple):
            pts=[v for xy in pts for v in xy]
        self.draw.line([2*v+1 for v in pts],fill,2*width-1)

    def polygon(self,pts,fill,outline=None):
        self.draw.polygon([(x*2+1,y*2+1) for x,y in pts],fill,outline=outline)


def conifers(d,night):
    rng=Random(676)
    distant,outer,shadow,green,tip,glint=(
        ['#1b3652','#101d3a','#060f23','#102948','#205071','#38728a'] if night
        else ['#19777c','#115258','#072c38','#0c5150','#148260','#41ad69'])
    for side in (-1,1):
        for n in range(54):
            x=129+side*(3*n+rng.randrange(-1,2))
            h=rng.randrange(6,17)+n//2
            d.polygon([(x-5,155),(x,155-h),(x+6,155)],distant)
            if n>7:
                x+=side*2
                h=rng.randrange(10,26)+n//2
                d.polygon([(x-7,161),(x,161-h),(x+6,161)],outer)
        d.polygon([(130+side*20,160),(130+side*85,154),(130+side*135,145),
                   (130+side*135,178),(130+side*57,165)],outer)
    for x,b,h,w in [(85,175,43,10),(188,176,54,11),(67,178,63,14),
                    (204,175,65,13),(43,181,72,16),(225,178,79,16),
                    (10,187,117,22),(247,187,120,22),
                    (29,185,94,20),(216,182,62,16),(57,176,44,12),(235,187,65,13),
                    (4,189,81,16),(256,185,89,18)]:
        top=b-h
        d.rectangle((x-1,top,x+1,b),shadow)
        for j in range(9):
            y=top+int(j*h*.096)
            for side in (-1,1):
                r=max(2,round(w*(j+2)/10)+rng.randint(-2,1))
                end=y+h//6+rng.randint(-2,2)
                lit=(side>0)==(x<130)
                d.polygon([(x,y),(x+side*r,end),(x+side*(r//2),end-1),
                           (x,end+3)],shadow)
                for k in range(1,r+1):
                    u=x+side*k
                    v=y+int((end-y)*(k/r)**.85)+rng.randrange(-1,2)
                    d.line((u,v,u,v+rng.randint(1,5)),green if lit else shadow)
                    if k%3==1:
                        d.line((u-side*2,v-3,u+side,v),tip if lit else green,2)
                        d.line((u+side,v,u+side,v+2),green)
                        if lit and rng.randrange(2):
                            d.point((u-side,v-2),glint)
        d.line((x,top-2,x,top+5),tip)


def detail_sky(d,night):
    rng=Random(2378)
    if night:
        for i in range(85):
            x,y=rng.randrange(17,244),rng.randrange(2,116)
            if (x-150)**2+(y-23)**2>23**2:
                d.point((x,y),rng.choice(['#769ae6','#4c619a','#fdeab8']))
    else:
        for x,y,w in [(35,49,19),(57,108,39),(173,111,28),(202,40,18),(104,39,14),
                      (26,91,14),(181,109,26),(205,42,24),(47,46,10),(60,110,10)]:
            d.line((x,y,x+w,y),'#bcf0ff')
    for i in range(30):
        x,y=rng.randrange(100,163),rng.randrange(154,176)
        d.line((x,y,x+rng.randrange(2,11),y),'#456eaa' if night else '#9df7fa')
    for x,y in [(92,112),(130,114),(174,110)]:
        d.polygon([(x-12,y+11),(x,y),(x+3,y+4),(x-1,y+2),(x-4,y+8),
                   (x-5,y+6)],'#aecdf4' if night else '#ffffff')
        d.line((x-2,y+5,x-11,y+17),'#6884be' if night else '#b8dcfb')


def detail_camp(d,night,offset):
    # Guy lines, stitched ridge, folded fabric and a small lantern.
    def line(x,y,u,v,ink):
        d.line((x,y-offset,u,v-offset),ink)
    seam='#ffc357' if night else '#ffdc72'
    line(70,163,102,160,seam)
    line(50,198,79,202,'#b24330')
    line(73,164,53,196,'#ef772f')
    line(89,162,70,193,'#ffb02d')
    line(100,163,79,200,'#fe9631')
    line(104,162,82,204,'#fff0ab')
    line(105,162,128,205,'#fff6a4')
    line(106,172,112,188,'#ff9837')
    line(86,190,86,187,'#392433')
    line(81,192,92,192,'#2b1826')
    line(84,194,84,199,'#fffba0')
    line(87,195,87,199,'#ffffff')
    line(88,202,93,202,'#643127')
    line(90,206,125,204,'#ea7728')


def leaf_detail(d,night,metrics):
    rng=Random(942)
    low,green,tip=(['#103d26','#15512c','#35693c'] if night else
                   ['#144827','#1b5c32','#388149'])
    for i in range(210):
        x,y=rng.randrange(16,245),rng.randrange(186 if metrics else 227,260)
        if metrics:
            if y<193 and 67<x<188: continue
            if y<206 and 92<x<157: continue
            if (y<214 and (25<x<97 or 156<x<231)) or (208<y<238 and 43<x<216):
                continue
        side=rng.choice([-1,1])
        d.line((x,y,x+side*2,y-2),green,2)
        d.point((x+side*2,y-2),tip)
        d.line((x,y+1,x-side*2,y),low)


def cloud(i,puffs):
    mask=Image.new('L',(16 if i==10 else 38,58))
    d=ImageDraw.Draw(mask)
    for n,(x,y) in enumerate(puffs):
        r=4 if i==10 else 6
        u,v=2*x+1,2*y+1
        d.ellipse((u-r-1,v-r-1,u+r,v+r),255)
        if i!=10 and n%3==0 and 3<y<23:
            d.ellipse((u-r,v-8,u+r,v+7),255)
    if i in (8,9):
        d.rounded_rectangle((12,12,25,23),radius=5,fill=0)
    if i in (6,8):
        d.rounded_rectangle((12,32,25,43),radius=5,fill=0)
    im=Image.new('RGBA',mask.size)
    for dy,ink in [(4,'#365faa'),(3,'#659ce3'),(1,'#91c9ff'),(0,'#c2e8ff')]:
        im.paste(ink,(0,dy,im.width,im.height+dy),mask)
    for y in range(54):
        for x in range(mask.width):
            if mask.getpixel((x,y)):
                if mask.getpixel((x,y+4)):
                    im.putpixel((x,y),(255,255,255,255))
                elif mask.getpixel((x,y+2)):
                    im.putpixel((x,y),(230,247,255,255))
    return im


def icons():
    green='#acf791'
    temp=Image.new('RGBA',(10,14))
    d=ImageDraw.Draw(temp)
    d.rounded_rectangle((2,0,7,10),2,green)
    d.ellipse((0,6,9,13),green)
    d.line((4,2,4,8),0,2)
    d.ellipse((3,8,6,11),0)
    flame=Image.new('RGBA',(14,16))
    d=ImageDraw.Draw(flame)
    d.polygon([(4,15),(1,12),(0,7),(3,9),(4,5),(8,0),(9,4),
               (10,7),(12,4),(13,11),(10,15)],green)
    d.polygon([(4,13),(5,10),(7,8),(9,12),(8,15),(5,15)],0)
    battery=Image.new('RGBA',(18,10))
    d=ImageDraw.Draw(battery)
    d.rounded_rectangle((0,0,15,9),1,green)
    d.rectangle((2,2,13,7),0)
    d.rectangle((3,3,9,6),green)
    d.rectangle((16,3,17,6),green)
    boot=Image.new('RGBA',(16,14))
    d=ImageDraw.Draw(boot)
    d.polygon([(0,0),(7,0),(7,5),(10,8),(14,8),(15,10),(15,11),(0,11)],green)
    d.line((0,13,15,13),green)
    d.line((3,2,7,2),0)
    d.line((3,4,7,4),0)
    d.line((5,6,8,6),0)
    return {'Thermometer':temp,'Calories':flame,'Battery':battery,'Boot':boot}
