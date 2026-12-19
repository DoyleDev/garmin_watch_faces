"""Compile Campixels' original sprite art to native Connect IQ resources."""
from pathlib import Path
from random import Random
import detail
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ROOT = Path(__file__).resolve().parents[1]
GRID = 130
NEAREST = Image.Resampling.NEAREST


def disk(draw, x, y, rx, ry, ink):
    draw.ellipse((x-rx, y-ry, x+rx, y+ry), ink)


def sky(d, night):
    if night:
        for x, y in [(26,19), (34,13), (42,16), (51,6), (60,15), (70,8),
                     (90,11), (99,19), (109,23), (115,30), (14,30),
                     (24,59), (94,56), (83,6), (57,11), (65,4), (40,9)]:
            d.point((x,y), '#a0c6fe')
        for x,y in [(31,22),(47,12),(60,9),(96,15),(106,28),(12,35),(89,58)]:
            d.line((x-1,y,x+1,y), '#ffc867')
            d.line((x,y-1,x,y+1), '#ffc867')
            d.point((x,y), '#fffee1')
        disk(d,75,12,7,7,'#ffbb64')
        disk(d,75,11,7,7,'#fff3b5')
        disk(d,78,9,6,6,'black')
    else:
        for y, ink in [(0,'#2275de'),(12,'#2c89ea'),(25,'#359ff3'),
                       (42,'#4cb6fa'),(53,'#71cfff'),(60,'#99e3ff'),(66,'#c0f1ff')]:
            d.rectangle((0,y,129,76),ink)
        for x,y in [(75,2),(75,22),(65,12),(85,12),(68,5),(82,5),(68,19),(82,19)]:
            d.line((x,y,x+(x-75)//8,y+(y-12)//8),'#ffed96',2)
        disk(d,75,12,7,7,'#ffac48')
        disk(d,75,11,7,6,'#ffe563')
        disk(d,74,10,5,5,'#fff484')
        for x,y in [(33,19),(44,12),(51,16)]:
            d.line((x-3,y-1,x-1,y,x,y+1,x+1,y,x+3,y-1),'#224685')
        for x,y,w in [(14,26,6),(20,24,7),(95,20,9),(96,20,13),
                      (7,50,11),(96,54,13),(32,59,15),(89,57,9)]:
            d.line((x,y,x+w,y),'#bcf5ff',2)


def mountains(d, night):
    shade, lit, ice, snow, low, water, ripple, glint = (
        ['#232852','#374382','#5c79be','#b9dafa','#203457','#123255','#275181','#75a7d5']
        if night else
        ['#4076ad','#669ed0','#9acdf2','#f3fcff','#3a87a0','#269eba','#5acee1','#cbffff'])
    def poly(points, color):
        d.polygon(points,color)
    poly([(0,64),(20,57),(33,65),(46,56),(62,70),(87,55),(99,64),(113,57),(129,65),
          (129,82),(0,82)],shade)
    poly([(24,75),(46,56),(42,66),(51,62),(60,73)],lit)
    poly([(71,71),(87,55),(84,64),(89,63),(94,72)],lit)
    poly([(36,65),(46,56),(54,63),(48,61),(47,63),(44,60),(41,63)],ice)
    poly([(80,62),(87,55),(94,61),(89,59),(89,61),(85,59)],ice)
    poly([(36,76),(53,64),(57,64),(65,57),(69,61),(72,62),(88,76)],shade)
    poly([(36,76),(53,64),(57,64),(65,57),(60,68),(66,65),(59,74)],lit)
    poly([(50,67),(57,64),(65,57),(73,63),(76,67),(67,63),(69,66),(64,62),(60,66),
          (60,64),(55,67)],ice)
    poly([(56,65),(65,57),(68,60),(65,59),(61,64),(62,61)],snow)
    poly([(42,69),(56,73),(65,71),(72,72),(91,67),(105,78),(35,78)],low)
    d.rectangle((27,77,103,92), water)
    rng = Random(736)
    for i in range(50):
        x,y = rng.randrange(43,92),rng.randrange(77,90)
        d.line((x,y,x+rng.randrange(1,8),y),ripple if i%5 else glint)


def pine(d, rng, x, base, h, w, palette):
    shadow, mid, light, trunk = palette
    top = base-h
    d.rectangle((x-w//7,top+3,x+w//8,base),trunk)
    for n in range(5):
        a = top + h*n*15//100
        b = a + h*28//100
        width = max(1, w*(n+2)//6)
        for side in (-1,1):
            end = x+side*width
            y = b+rng.choice([-1,0,1])
            d.polygon([(x,a),(end,y),(x+side*(width//2),y-1),(x,y+1)],shadow)
            if h<15:
                continue
            def branch(u,v):
                return (x + side*u, v)
            ink = light if (x<65)==(side==1) else mid
            d.polygon([(x,a),branch(width,y-1),branch(width//2,y-3),
                       branch(width//3,y-2),(x,y-5)],mid)
            for j in range(1,width+1):
                t = a+(y-a)*j//width
                if j%3==1 or j==width:
                    d.line((branch(max(j-3,0),t-3),branch(j,t-1)),ink, 2 if w>9 else 1)
                if j%3==0:
                    d.line((branch(j,y-2),branch(j,y+rng.randint(0,2))),shadow)
    d.line((x,top-1,x,top+2),light)


def forest(d, night):
    rng = Random(321)
    layers = ([('#152341','#152341','#243f69','#191932'),
               ('#0b1934','#142948','#235075','#101328'),
               ('#060c1e','#102344','#1a455c','#0e0b1b')] if night else
              [('#16727a','#16727a','#279388','#115067'),
               ('#10455a','#11645c','#36a472','#20384a'),
               ('#082638','#0b4945','#14805a','#231e2a')])
    for side in [-1,1]:
        for n in range(24):
            x=65+side*(n*3+rng.randint(0,2))
            pine(d,rng,x,77, rng.randrange(3,8)+n//2, 3,layers[0])
        for n in range(16):
            x=65+side*(12+n*4+rng.randint(-1,1))
            pine(d,rng,x,81,rng.randrange(7,14)+n,5,layers[1])
        d.polygon([(65+side*10,80),(65+side*35,76),(65+side*66,76),(65+side*66,85)],layers[1][0])
    for x,b,h,w in [(42,88,23,6),(97,89,29,7),(29,88,33,8),(108,90,36,8),
                    (15,93,43,10),(119,96,53,10),(5,94,67,12),(127,92,65,11)]:
        pine(d,rng,x,b,h,w,layers[2])


def clearing(d,night,metrics=False):
    rng=Random(77)
    lawn, grass, shine, dirt, sand, stone, dark = (
        ['#112335','#1d3942','#587051','#432736','#714039','#836057','#080e20']
        if night else
        ['#448749','#79b548','#ccdf5c','#a4693e','#db9953','#ffcb74','#11373a'])
    if metrics:
        d.polygon([(0,95),(31,91),(49,94),(70,96),(91,93),(129,94),(129,129),(0,129)],lawn)
    else:
        d.polygon([(0,86),(24,83),(47,88),(70,89),(101,85),(129,87),(129,129),(0,129)],lawn)
    for i in range(270):
        x,y=rng.randrange(130),rng.randrange(95 if metrics else 89,130)
        d.line((x,y,x+rng.randrange(1,6),y),rng.choice([grass,grass,dark,lawn]))
    disk(d,67,103,41,10,dirt)
    disk(d,76,103,29,8,sand)
    if night:
        disk(d,83,103,21,6,'#a85532')
        disk(d,83,103,13,4,'#ee8535')
    for i in range(27):
        x,y=rng.randrange(35,104),rng.randrange(99,110)
        d.line((x,y,x+rng.randrange(1,4),y),rng.choice([stone,dirt]))
    for x,y in [(34,92),(68,94),(91,91),(53,115),(42,110),(76,116),(93,113),(69,113),(86,120)]:
        d.line((x-2,y,x+2,y),dark)
        d.line((x,y,x-1,y-2),shine)
        d.line((x+1,y,x+2,y-1),grass)


def tent(d, night):
    ink='#241528'
    shade, fold, canvas, seam, front, edge = (
        ['#90313a','#c54a2b','#f07827','#ffb539','#ffce49','#fff298'] if night else
        ['#a83725','#df5524','#ff8326','#ffbe3b','#ffda57','#fff7ac'])
    def poly(coords,fill,outline=None):
        d.polygon(coords,fill,outline=outline)
    disk(d,45,103,25,3,ink)
    for x,y,u,v in [(36,82,19,101),(52,82,38,106),(52,82,70,104)]:
        d.line((x,y,u,v),seam)
        d.rectangle((u-1,v-1,u,v+1),ink)
    poly([(22,100),(34,80),(53,78),(66,103),(40,105)],ink)
    poly([(24,99),(35,81),(51,80),(40,103)],shade)
    poly([(25,98),(35,81),(51,80),(40,101)],fold)
    poly([(27,97),(35,81),(50,80),(39,99),(42,91),(35,96)],canvas)
    d.line((35,81,52,79),edge)
    d.line((30,97,38,89,35,95),fold)
    poly([(41,103),(52,80),(64,102)],front)
    poly([(43,103),(52,84),(62,102)],fold)
    poly([(45,102),(52,86),(61,102)],ink)
    poly([(48,102),(53,94),(55,99),(59,102)],'#532337')
    poly([(53,86),(57,94),(62,100),(58,99)],canvas)
    d.line((41,101,52,80,64,102),edge)
    d.line((40,103,64,102),shade)
    d.line((51,78,53,78),ink)
    # Lantern by the entrance.
    d.rectangle((41,96,45,102),ink)
    d.rectangle((42,97,44,100),'#ffa226')
    d.rectangle((43,97,44,99),'#fffcd0')
    d.line((42,95,44,95),ink)


def foreground(d,night):
    rng=Random(451)
    deep, dark, mid, tip = (['#050918','#10182c','#1c3646','#426252'] if night else
                             ['#061e2a','#103f41','#18715a','#76b443'])
    for side in [-1,1]:
        for i in range(19):
            x = 65+side*(13+i*3)
            y = 127-i*2+rng.randrange(-3,4)
            disk(d,x,y,7,6,dark)
            for j in range(5):
                a=x+rng.randint(-5,5)
                b=y-rng.randint(4,10)
                d.line((x,y,a,b),mid,2)
                d.point((a,b),tip)
            disk(d,x,y+3,6,5,deep)
    for x,y in [(25,107),(32,111),(41,117),(87,113),(96,108),(102,105),(48,124)]:
        d.line((x,y,x,y+4),mid)
        d.line((x-1,y,x+1,y),'#ff922e')
        d.point((x,y-1),'#fff68d')
    if night:
        for x,y in [(14,86),(20,77),(32,71),(104,83),(99,92),(114,74),(47,110),(34,114),(90,117)]:
            disk(d,x,y,1,1,'#665233')
            d.point((x,y),'#fff871')


def scene(night,metrics=False,fine=False):
    scale=2 if fine else 1
    pen=detail.FinePen if fine else ImageDraw.Draw
    im=Image.new('RGB',(GRID*scale,GRID*scale))
    d=pen(im)
    sky(d,night)
    if night:
        for x,y in [(15,29),(19,48),(47,51),(82,53),(114,44),(72,25),
                    (37,56),(21,23),(29,54),(58,54),(106,23),(99,53),(110,32),
                    (53,19),(45,29),(85,20),(69,52),(61,37),(88,55),(18,39)]:
            d.point((x,y),'#aacbff')
        for x,y in [(37,18),(21,29),(114,39),(53,55),(86,20),(101,55)]:
            d.line((x-1,y,x+1,y),'#ffe194')
            d.line((x,y-1,x,y+1),'#ffe194')
    else:
        for x,y,w in [(12,43,6),(23,53,10),(35,54,6),(49,19,9),(112,31,6),(92,18,9)]:
            d.line((x,y,x+w,y),'#b5f1ff')
    mountains(d,night)
    if fine:
        detail.detail_sky(d.draw,night)
        detail.conifers(d.draw,night)
    else:
        forest(d,night)
    if metrics:
        base=Image.new('RGBA', im.size)
        clearing(pen(base),night,True)
        im.paste(base,(0,-10*scale),base)
    else:
        clearing(d,night)
    if metrics:
        # Raise the campsite just above the foreground foliage.
        upper=Image.new('RGBA', im.size)
        tent(pen(upper),night)
        im.paste(upper,(0,-11*scale),upper)
    else:
        tent(d,night)
    if fine:
        detail.detail_camp(d.draw,night,22 if metrics else 0)
    foreground(d,night)
    undergrowth(d,night,metrics)
    if metrics:
        bushes(d,night)
    if fine:
        detail.leaf_detail(d.draw,night,metrics)
    return im


def fire(frame,fine=False):
    """Transparent 30 × 33 tile at (68, 76), including stones and embers."""
    im = Image.new('RGBA',(60,66) if fine else (30,33))
    d=detail.FinePen(im) if fine else ImageDraw.Draw(im)
    ink='#321825'
    disk(d,15,28,12,2,ink)
    for x,y in [(6,26),(10,25),(16,24),(21,25),(25,26),(23,29),(17,30),(11,30),(7,29)]:
        disk(d,x,y,3,2,ink)
        disk(d,x,y-1,2,1,'#674453')
        d.line((x-1,y-2,x+1,y-2),'#eda466')
    for x,u in [(8,22),(22,8)]:
        d.line((x,24,u,28),ink,5)
        d.line((x,23,u,27),'#a14326',2)
        disk(d,u,28,2,2,ink)
        disk(d,u,28,1,1,'#f28b3b')
    a=[0,-2,1,2][frame]
    b=[0,2,-2,1][frame]
    d.polygon([(8,25),(6,21),(7,16+b),(10,19),(12,16),(11+a,12),(16+a,6+b),
               (16+a,11+b),(19,15),(19,18),(22,13-b),(22,18),(24,21),(21,25),
               (17,27),(12,26)],'#f43c16')
    d.polygon([(11,25),(8,21),(9,19+b),(12,21),(13,16),(15+a,12+b),(17,16),
               (18,21),(21,18-b),(21,23),(19,25),(16,26)],'#ff961c')
    d.polygon([(11,23),(12,21),(14,22),(16,16+b),(17,21),(19,20),(18,24),
               (15,26),(12,25)],'#ffe63e')
    d.polygon([(13,24),(15,20),(17,24),(15,25)],'#fffadb')
    for n,(x,y) in enumerate([(8,13),(21,9),(11,6),(19,3)]):
        x += (a if n%2 else b)
        y = 1+(y-frame*2)%13
        d.line((x,y,x,y+(n%2)), ['#ffb527','#ff6231'][n%2])
    return im


# Coordinates are the centers of the cloud puffs. Curves are deliberately
# asymmetric so adjacent digits do not look like a row of identical circles.
TOP = [(4,6),(6,4),(10,3),(13,4),(15,7)]
LEFT = [(3,10),(4,13)]
RIGHT = [(15,10),(14,13)]
BAR = [(6,14),(9,13),(12,14)]
LOW_L = [(3,17),(4,20)]
LOW_R = [(15,17),(14,20)]
BASE = [(4,21),(6,23),(10,23),(13,23),(15,21)]
PUFFS = [
    TOP + LEFT + RIGHT + LOW_L + LOW_R + BASE,
    [(4,8),(6,6),(9,4),(10,7),(9,11),(10,14),(9,17),(10,20),
     (4,23),(7,22),(10,23),(14,23)],
    TOP + [(14,10),(12,13),(8,15),(5,18),(3,21)] + BASE[1:4]+[(15,23)],
    [(3,4),(7,3),(10,4),(13,4),(15,7)]+RIGHT+BAR[1:]+LOW_R+BASE[1:]+[(3,23)],
    [(6,4),(5,7),(3,11),(3,15),(7,15),(11,15),(15,15),
     (13,10),(13,19),(13,23)],
    [(15,4),(11,3),(7,4),(4,4),(3,8),(3,12),(6,13),(10,12),(13,13),
     (15,16),(14,19)]+BASE,
    [(13,3),(9,3),(6,5),(4,7)]+LEFT+BAR+[(14,14)]+LOW_L+LOW_R+BASE,
    [(3,4),(7,3),(11,4),(15,4),(14,7),(12,10),(10,13),(9,16),(8,20),(7,23)],
    TOP + [(3,9),(5,12),(15,9),(13,12)]+BAR+LOW_L+LOW_R+BASE,
    TOP + LEFT + RIGHT + BAR + [(15,16),(14,19),(12,22),(9,23),(5,23)],
    [(3,9),(4,10),(3,18),(4,19)]
]


def cloud_digit(i):
    w=8 if i==10 else 19
    mask=Image.new('L',(w,29))
    d=ImageDraw.Draw(mask)
    for n,(x,y) in enumerate(PUFFS[i]):
        radius=2 if i==10 else 3
        disk(d,x,y,radius,radius,255)
        if i!=10 and n%3==0 and 3<y<23:
            disk(d,x,y,3,4,255)
    if i in (8,9):
        d.rounded_rectangle((6,6,12,11),radius=2,fill=0)
    if i in (6,8):
        d.rounded_rectangle((6,16,12,21),radius=2,fill=0)
    im=Image.new('RGBA',mask.size)
    for dy,ink in [(2,'#336bc0'),(1,'#82bafa'),(0,'#c2e9ff')]:
        im.paste(ink,(0,dy,w,29+dy),mask)
    # Shade just the underside of each lobe, preserving the holes in 0/6/8/9.
    for y in range(27):
        for x in range(w):
            if mask.getpixel((x,y)) and mask.getpixel((x,y+2)):
                im.putpixel((x,y),(255,255,255,255))
    return im


def ambient_digit(src):
    # One logical pixel of gray follows the edge of each cloud.
    alpha = src.getchannel('A')
    inset = Image.new('L',(src.width+2,src.height+2))
    inset.paste(alpha,(1,1))
    inset = inset.filter(ImageFilter.MinFilter(3)).crop((1,1,src.width+1,src.height+1))
    im = Image.new('RGBA',src.size,'#b0b0b0')
    im.putalpha(ImageChops.subtract(alpha,inset))
    return im


def leaf_palette(night):
    return (['#0b301c','#104525','#195732','#478552'] if night else
            ['#0d3c21','#16512c','#22733a','#68ad51'])


def undergrowth(d,night,metrics):
    # Low, overlapping shrubs across the whole foreground, including the center.
    rng=Random(244)
    deep,mid,lit,tip=leaf_palette(night)
    shade='#071e19' if night else '#092c20'
    lip=104 if metrics else 115
    d.rectangle((0,lip+2,129,129),deep)
    for x in range(0,135,6):
        y=lip-min(9,abs(x-66)//5)+rng.randint(-1,1)
        disk(d,x,y+4,7,6,mid)
        for dx in (-4,-1,2,4):
            h=y+rng.randrange(-3,1)
            d.line((x+dx,y+2,x+dx-1,h),lit,2)
            if rng.randrange(3)==0:
                d.point((x+dx-1,h-1),tip)
        disk(d,x,y+6,7,6,deep)

    # Dimmer leaves toward the bezel keep the clearing and digits prominent.
    for x in range(0,135,7):
        y=121+rng.randrange(-2,3)
        disk(d,x,y+6,9,7,shade)
        for dx in (-5,-2,2,5):
            h=y+rng.randint(-3,1)
            d.line((x+dx,y+2,x+dx-2,h),mid,2)
            if rng.randrange(3):
                d.line((x+dx,y+1,x+dx+2,h-1),lit)
        disk(d,x,y+9,8,7,shade)


def bushes(d,night):
    rng=Random(381)
    deep,mid,lit,tip=leaf_palette(night)
    for side in (-1,1):
        for j in range(16):
            x=65+side*(11+j*3)
            y=113-j+rng.randrange(-2,3)
            disk(d,x,y,7,7,mid)
            for k in range(6):
                u,v=x+rng.randrange(-6,6),y-rng.randrange(4,10)
                d.line((x,y,u,v),lit,2)
                if k%2:
                    d.line((u,v,u-1,v-1),tip)
            disk(d,x,y+3,7,7,deep)
        for x,y,r in [(17,111,10),(30,107,10),(39,106,10),(28,113,9),(14,113,8)]:
            disk(d,65+side*x,y,r,r,deep)
        for j in range(20):
            x=65+side*rng.randrange(10,46)
            y=rng.randrange(116,124)
            d.line((x,y+1,x+1,y-1),mid)
            d.line((x,y,x-2,y-2),lit if j%4 else tip)
    # Raise the sides only. Keep the clearing between the two outer shrubs.
    for side in (-1,1):
        for dx,y,r in [(49,95,8),(41,94,7),(33,94,7),(25,96,6),(19,98,5)]:
            x=65+side*dx
            disk(d,x,y+5,r+2,6,mid)
            for offset in (-4,-1,3):
                d.line((x+offset,y+1,x+offset-2,y-1),lit,2)
                d.point((x+offset-2,y-2),tip)
            disk(d,x,y+7,r+2,7,deep)
    # Unbroken shade around the widest values in either layout.
    for x,y,r,h in [(27,102,18,7),(102,102,21,7),(38,111,18,6),
                    (90,111,21,6),(65,114,20,6)]:
        disk(d,x,y,r,h,deep)
    for x,y in [(14,96),(19,108),(35,95),(54,105),(49,100),(67,107),
                (111,106),(115,99),(79,99),(72,104),(96,119),(46,119),
                (55,120),(63,122),(71,121),(79,120),(61,106)]:
        d.line((x,y,x-2,y-1),mid)
        d.line((x,y,x+1,y-2),lit)
        d.point((x,y-2),tip)


def metric_icons():
    # Draw these separately so each icon stays with its value in both layouts.
    ink='#acf791'
    temp=Image.new('RGBA',(5,7))
    d=ImageDraw.Draw(temp)
    d.rounded_rectangle((1,0,3,5),1,ink)
    disk(d,2,5,2,1,ink)
    d.line((2,2,2,5),0)
    flame=Image.new('RGBA',(7,8))
    d=ImageDraw.Draw(flame)
    d.polygon([(2,7),(0,5),(0,3),(2,4),(4,0),(5,3),(6,2),(6,6),(5,7)],ink)
    d.polygon([(2,6),(3,3),(5,6),(4,7)],0)
    battery=Image.new('RGBA',(9,5))
    d=ImageDraw.Draw(battery)
    d.rectangle((0,0,7,4),ink)
    d.rectangle((1,1,6,3),0)
    d.rectangle((1,1,4,3),ink)
    d.point((8,2),ink)
    boot=Image.new('RGBA',(8,7))
    d=ImageDraw.Draw(boot)
    d.polygon([(0,0),(3,0),(3,3),(7,4),(7,5),(0,5)],ink)
    d.line((0,6,7,6),ink)
    d.line((1,2,3,2),0)
    return {'Thermometer':temp,'Calories':flame,'Battery':battery,'Boot':boot}


CHARS = '0123456789-%°CFK'
ROWS = [
    [6,9,9,9,9,6], [2,6,2,2,2,7], [14,1,1,6,8,15], [14,1,6,1,1,14],
    [2,6,10,15,2,2], [15,8,14,1,1,14], [7,8,14,9,9,6], [15,1,2,4,4,4],
    [6,9,6,9,9,6], [6,9,9,7,1,14], [0,0,6,0,0,0], [9,1,2,4,8,9],
    [6,6,0,0,0,0], [7,8,8,8,8,7], [15,8,14,8,8,8], [9,10,12,12,10,9]
]


def letters():
    im=Image.new('RGBA',(5*len(ROWS),6))
    d=ImageDraw.Draw(im)
    for i,rows in enumerate(ROWS):
        for y,row in enumerate(rows):
            for x in range(4):
                if row & (8 >> x):
                    d.point((5*i+x,y),'#ffffff')
    return im


def write_font(folder,scale):
    folder.mkdir(exist_ok=True,parents=True)
    w,h=5*scale,6*scale
    sheet=letters().resize((len(CHARS)*w,h),NEAREST)
    sheet.save(folder/'metrics.png')
    lines=[f'info face="Campixels" size={h} bold=0 italic=0 charset="" unicode=1 stretchH=100 smooth=0 aa=1 padding=0,0,0,0 spacing=0,0 outline=0',
           f'common lineHeight={h} base={h} scaleW={sheet.width} scaleH={h} pages=1 packed=0 alphaChnl=0 redChnl=0 greenChnl=0 blueChnl=0',
           'page id=0 file="metrics.png"', f'chars count={len(CHARS)}']
    for ch in sorted(CHARS):
        lines.append(f'char id={ord(ch)} x={CHARS.index(ch)*w} y=0 width={4*scale} height={h} xoffset=0 yoffset=0 xadvance={w} page=0 chnl=15')
    (folder/'metrics.fnt').write_text('\n'.join(lines)+'\n')
    (folder/'fonts.xml').write_text('<fonts>\n    <font id="Metrics" filename="metrics.fnt" />\n</fonts>\n')


def show_metrics(im,three=True,fine=True):
    # Sample readings for the README only.
    size=im.width
    scale=3 if size==454 else 2
    w,h=5*scale,6*scale
    chars=letters().resize((len(CHARS)*w,h),NEAREST)
    color = "#aaffaa" if size==260 else "#acf791"
    icons=metric_icons()
    sprites=detail.icons() if fine else icons
    if three:
        rows=[('Thermometer',19,101,'72°F'),('Battery',81 if size==260 else 84,101,'83%'),('Boot',None,111,'12746')]
    else:
        rows=[('Thermometer',16,98,'72°F'),('Calories',25,107,'1862'),
              ('Battery',82,98,'83%'),('Boot',72 if size==260 else 73,107,'12746')]
    for name,x,y,text in rows:
        src=icons[name]
        icon=native(sprites[name],(src.width*size//GRID,src.height*size//GRID),size==260)
        advance=(src.width+2)*size//GRID
        left=(size-advance-len(text)*w)//2 if x is None else x*size//GRID
        v=y*size//GRID
        im.paste(icon,(left,v+h//2-icon.height//2),icon)
        for j,c in enumerate(text):
            i=CHARS.index(c)
            glyph=chars.crop((i*w,0,(i+1)*w,h)).getchannel('A')
            u=left+advance+j*w
            im.paste(color,(u,v,u+w,v+h),glyph)
    return im


def native(sprite, size, solar):
    sprite=sprite.resize(size,NEAREST)
    if solar:
        # MIP has four intensity levels per RGB channel. Avoid noisy dithering.
        table = [85*round(i/85) for i in range(256)]
        sprite=sprite.point(table*len(sprite.getbands()))
    return sprite


def preview(assets, hour, minute, frame=0, ambient=False, metrics=False):
    size=assets['Day'].width
    im=Image.new('RGB',(size,size))
    if not ambient:
        im=assets[('Day' if 6<=hour<18 else 'Night')+('Camp' if metrics else '')].copy()
        tile=assets[f'Fire{frame}']
        im.paste(tile,(68*size//GRID,(64 if metrics else 76)*size//GRID),tile)
    glyphs=[assets[('Dim' if ambient else 'Digit')+str(i)]
            for i in (hour//10,hour%10,10,minute//10,minute%10)]
    gap= (3 if ambient else 2)*size//GRID
    x=(size-sum(s.width for s in glyphs)-4*gap)//2
    y= (size//2 + (10 if minute%2 else -10)*size//GRID - glyphs[0].height//2
        if ambient else size*23//GRID)
    for sprite in glyphs:
        im.paste(sprite,(x,y),sprite)
        x+=sprite.width+gap
    mask=Image.new('L',im.size)
    ImageDraw.Draw(mask).ellipse((0,0,size-1,size-1),255)
    im.putalpha(mask)
    return im


def build(device,size,icon_size,fine=False):
    solar=size==260
    folder=ROOT / ('resources-'+device) / 'drawables'
    folder.mkdir(exist_ok=True,parents=True)
    scale=2 if solar else 3
    shapes=metric_icons()
    sprites=detail.icons() if fine else shapes
    assets={name:native(sprites[name],(src.width*size//GRID,src.height*size//GRID),solar)
            for name,src in shapes.items()}
    write_font(folder.parent/'fonts',scale)
    for name,night in [('Day',False),('Night',True)]:
        assets[name]=native(scene(night,fine=fine),(size,size),solar)
        assets[name+'Camp']=native(scene(night,True,fine),(size,size),solar)
    for frame in range(4):
        assets[f'Fire{frame}']=native(fire(frame,fine),(size*30//GRID,size*33//GRID),solar)
    for i in range(11):
        src=cloud_digit(i)
        face=detail.cloud(i,PUFFS[i]) if fine else src
        assets[f'Digit{i}']=native(face,(src.width*size//GRID,src.height*size//GRID),solar)
        src=ambient_digit(src)
        assets[f'Dim{i}']=native(src,(src.width*2,src.height*2),solar)
    icon=Image.new('RGBA',(36,36))
    icon.alpha_composite(fire(0),(3,0))
    assets['LauncherIcon']=native(icon,(icon_size,icon_size),solar)
    xml=['<drawables>']
    for name,bitmap in assets.items():
        bitmap.save(folder / (name+'.png'),optimize=True)
        xml.append(f'    <bitmap id="{name}" filename="{name}.png" dithering="none" />')
    (folder / 'drawables.xml').write_text('\n'.join(xml+['</drawables>','']))
    if not solar:
        for name,h,m,dim in [('day',10,8,False),('night',21,45,False),('ambient',23,58,True)]:
            preview(assets,h,m,ambient=dim).save(ROOT/'preview'/f'{name}.png')
        show_metrics(preview(assets,10,8,metrics=True)).save(ROOT/'preview'/'metrics.png')
        comparison=Image.new('RGB',(974,500),'#17212c')
        for index in (0,1):
            face=show_metrics(preview(assets,10,8,metrics=True),three=index==0)
            comparison.paste(face,(22+index*476,23),face)
        comparison.save(ROOT/'preview'/'layouts.png')
        # One comparison uses exactly the same time, values and composition.
        coarse={'Day':assets['Day'],'DayCamp':native(scene(False,True),(size,size),False),
                'Fire0':native(fire(0),assets['Fire0'].size,False)}
        for i in range(11):
            name=f'Digit{i}'
            coarse[name]=native(cloud_digit(i),assets[name].size,False)
        for i,art in enumerate([coarse,assets]):
            face=show_metrics(preview(art,10,8,metrics=True),fine=bool(i))
            comparison.paste(face,(22+i*476,23),face)
        comparison.save(ROOT/'preview'/'density.png')
        frames=[]
        for frame in range(4):
            pair=Image.new('RGB',(974,500),'#17212c')
            for i,(h,m) in enumerate([(10,8),(21,45)]):
                face=show_metrics(preview(assets,h,m,(frame+i)%4,metrics=True))
                pair.paste(face,(22+i*476,23),face)
            frames.append(pair)
        frames[0].save(ROOT/'preview'/'campixels.png')
        frames[0].save(ROOT/'preview'/'campixels.gif',save_all=True,
                       append_images=frames[1:],duration=1000,loop=0)
    return assets


if __name__=='__main__':
    build('fenix847mm',454,65,fine=True)
    build('fenix8solar47mm',260,40)
