"""Check actual compiled input sprites against the round screen and AOD budget."""
from pathlib import Path
from math import hypot, pi
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def check(device, size):
    folder = ROOT / ('resources-'+device) / 'drawables'
    images = {p.stem: Image.open(p).convert('RGBA') for p in folder.glob('*.png')}
    assert images['Day'].size == images['Night'].size == (size,size)
    if size == 260:
        colors = {c[:3] for im in images.values() for _,c in im.getcolors(65536) if c[3]}
        assert len(colors) <= 64
    assert len({images['Fire'+str(i)].tobytes() for i in range(4)}) == 4
    margin = size
    max_lit = 0
    radius = size/2
    # Check visible metrics, including a 100% battery and five-digit steps.
    scale = 3 if size == 454 else 2
    rows = [('Thermometer',19,101,7,5), ('Battery',81 if size==260 else 84,101,11,4),
            ('Boot',None,111,10,5), ('Thermometer',16,98,7,5),
            ('Calories',25,107,9,5), ('Battery',82,98,11,4),
            ('Boot',72 if size==260 else 73,107,10,5)]
    boxes=[]
    for name,x,y,advance,count in rows:
        icon=images[name]
        offset=advance*size//130
        width=5*scale*count
        left=(size-offset-width)//2 if x is None else x*size//130
        top=y*size//130
        icon_top=top+3*scale-icon.height//2
        boxes.append((left,icon_top,left+icon.width,icon_top+icon.height))
        boxes.append((left+offset,top,left+offset+width,top+6*scale))
    clearance = min(radius-hypot(x-radius,y-radius)
                    for l,t,r,b in boxes for x in (l,r) for y in (t,b))
    assert clearance > 0
    print(device,'minimum metrics clearance %.1f px'%clearance)
    # Conservatively use the corners of each complete clock bounding box.
    for mode in ['Digit','Dim'] if size == 454 else ['Digit']:
        dim = mode == 'Dim'
        sprites = [images[mode+str(i)] for i in range(11)]
        gap = (3 if dim else 2)*size//130
        counts = [s.getchannel('A').histogram()[255] for s in sprites]
        for hr in range(24):
            for minute in range(60):
                for twelve in (True,False):
                    h = (hr%12 or 12) if twelve else hr
                    digits = [h//10,h%10,10,minute//10,minute%10]
                    if twelve and h<10:
                        digits.pop(0)
                    w = sum(sprites[i].width for i in digits) + gap*(len(digits)-1)
                    x = (size-w)//2
                    if dim:
                        assert sprites[0].height < 2*(size*10//130)
                        max_lit = max(max_lit, sum(counts[i] for i in digits))
                    else:
                        margin=min(margin,radius-hypot(max(radius-x,x+w-radius),radius-size*23//130))
    assert margin>0, 'Digit touches round bezel'
    print(device,'minimum bounding-box clearance %.1f px'%margin)
    if size==454:
        fraction=max_lit/(pi*radius**2)
        assert fraction < 0.1
        print('AMOLED ambient, max %d lit pixels (%.2f%%), consecutive bands disjoint'%
              (max_lit,100*fraction))


if __name__=='__main__':
    check('fenix847mm',454)
    check('fenix8solar47mm',260)
