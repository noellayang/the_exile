"""Creates original low-resolution pixel scenery. No source artwork is edited."""
from PIL import Image, ImageDraw
from pathlib import Path
import random, math
OUT=Path(__file__).resolve().parents[1]/'assets/backgrounds'
UI=OUT.parent/'ui'
W,H=480,270
def setup(seed,top,bottom):
    global im,d,r
    r=random.Random(seed)
    im=Image.new('RGB',(W,H),top);d=ImageDraw.Draw(im)
    for y in range(H):
        t=y/H
        d.line((0,y,W,y),fill=tuple(round(a*(1-t)+b*t) for a,b in zip(top,bottom)))
def rect(x,y,xx,yy,c):
    if xx<x or yy<y:return
    d.rectangle((int(x),int(y),int(xx),int(yy)),fill=c)
def line(points,c,w=1):d.line([(int(a),int(b)) for a,b in points],fill=c,width=w)
def poly(pts,c):d.polygon([(int(a),int(b)) for a,b in pts],fill=c)
def speckles(box,colors,n=200):
    x0,y0,x1,y1=box
    for _ in range(n):
        x=r.randrange(x0,x1);y=r.randrange(y0,y1);rect(x,y,x+r.choice([1,1,2,3]),y+r.choice([0,1,2]),r.choice(colors))
def clouds(y=35):
    for _ in range(10):
        x=r.randrange(-40,440); yy=y+r.randrange(-18,30);w=r.randrange(20,110)
        col=r.choice(['#d2cfad','#c2c4a6','#aab9a6'])
        rect(x,yy,x+w,yy+3,col);rect(x+8,yy-3,x+w-13,yy-1,col);rect(x+20,yy-6,x+w-27,yy-3,col)
def building(x,y,w,h,base='#56676b',win='#323e45',side='#414e52'):
    rect(x,y,x+w,y+h,base);rect(x+w-8,y,x+w,y+h,side);rect(x-2,y-3,x+w+2,y,side)
    for yy in range(y+9,y+h-3,13):
        for xx in range(x+5,x+w-9,10):
            rect(xx,yy,xx+4,yy+6,win if r.random()<.85 else '#81918a')
            if r.random()<.2:rect(xx,yy+5,xx+4,yy+6,'#818b77')
    for _ in range(w//5):
        xx=r.randrange(x,x+w);yy=r.randrange(y,y+h);rect(xx,yy,xx+2,yy+1,'#748078')
def skyline(base=170):
    for x in range(-10,W,23):
        y=r.randrange(65,145);building(x,y,r.randrange(19,37),base-y,'#849691','#657c7a','#718480')
    for x in range(-15,W,35):
        y=r.randrange(92,153);building(x,y,r.randrange(29,47),base-y,'#687e7b','#3e5556','#506967')
def vine(x,y,length=50):
    for i in range(length):
        xx=x+int(4*math.sin(i/6)); yy=y+i
        rect(xx,yy,xx+1,yy,'#4b6248')
        if i%5==0:
            col=r.choice(['#6f8453','#91a16c','#526c49','#b0ad6c'])
            rect(xx-4,yy,xx+2,yy+2,col);rect(xx,yy+2,xx+4,yy+4,col)
def bush(x,y,scale=1):
    for _ in range(17):
        xx=x+r.randint(-12,12)*scale;yy=y+r.randint(-8,4)*scale
        rect(xx,yy,xx+r.randint(3,8)*scale,yy+r.randint(2,5)*scale,r.choice(['#425b40','#62754a','#82915b','#a2a876','#344d3d']))
def weeds(y=231):
    for _ in range(85):
        x=r.randrange(W);yy=y+r.randrange(-9,25);h=r.randrange(3,17)
        line([(x,yy),(x-r.randrange(2,6),yy-h)],r.choice(['#4c6646','#789057','#9a9b60']),1)
        line([(x,yy),(x+r.randrange(2,7),yy-h+3)],'#516b48',1)
def water(y,c1='#426b72',c2='#799799'):
    rect(0,y,W,H,c1)
    for _ in range(110):
        x=r.randrange(W);yy=r.randrange(y,H);rect(x,yy,min(W,x+r.randrange(4,26)),yy,r.choice([c2,'#365961','#567d7d']))
def save(name):
    im.resize((960,540),Image.Resampling.NEAREST).save(OUT/(name+'.jpg'),quality=96,subsampling=0)
def roof(name,seed,kind='camp',night=False):
    setup(seed,(142,164,157),(224,199,144));clouds();skyline()
    if kind=='tower':
        for x in [52,383]:
            rect(x,25,x+5,186,'#424c4d');rect(x-14,63,x+21,67,'#424c4d')
            for i in range(4):line([(x-16+i*5,64),(240,23+i*3),(383+18-i*3,65)],'#59605d')
        rect(190,36,239,182,'#87938e');rect(231,36,239,182,'#4d6061')
        for y in range(42,176,15):rect(198,y,224,y+7,'#495f68')
        rect(205,15,209,36,'#4b5c58');rect(200,10,213,15,'#d9c686')
        rect(123,170,349,179,'#aeb1a0')
    if kind=='crossing':
        building(-13,53,114,154,'#8b9b90','#4a6261','#596966');building(389,68,103,144,'#879185','#475c5b','#526563')
        poly([(101,153),(379,178),(379,190),(101,166)],'#594b3b')
        for x in range(103,380,13):line([(x,153+(x-100)/11),(x,166+(x-100)/11)],'#a99061',2)
    else:
        building(10,112,80,94,'#92988b','#576b68','#667368')
        rect(13,115,30,123,'#b1b5a0');vine(60,111,87)
    poly([(0,197),(480,183),(480,H),(0,H)],'#696d60')
    for y in [211,236,261]:line([(0,y),(W,y-8)],'#444f47',2)
    for x in range(-120,700,66):line([(240+(x-240)*.37,191),(x,H)],'#4e5b50')
    rect(0,179,480,186,'#4b5952');rect(0,177,480,180,'#b0b5a0')
    for x in range(0,W,24):rect(x,158,x+2,181,'#4b5b51')
    if kind=='camp':
        rect(16,202,102,237,'#9b8c69');rect(24,207,92,232,'#5d4e40');rect(30,207,86,209,'#d4b77e')
        for x,y in [(45,198),(97,196),(375,191),(438,204)]:
            rect(x,y,x+24,y+12,'#ad9570');bush(x+12,y-2)
        rect(359,159,414,198,'#647268');rect(355,155,417,160,'#acb4a0');rect(376,170,398,198,'#313f3b')
    if kind=='tower':
        rect(183,190,262,208,'#84765c');rect(196,184,249,191,'#a9ae8d');rect(211,180,224,184,'#d7c8a0')
        for x in [177,274]:bush(x,197)
    weeds(252);speckles((0,203,480,270),['#71766a','#8e8c70','#596555'],120)
    if night:
        # A separately rendered night palette for the same rooftop.
        pix=im.load()
        for y in range(H):
            for x in range(W):
                a,b,c=pix[x,y];pix[x,y]=(a*48//100,b*63//100,min(255,c*77//100+15))
        for x,y in [(15,13),(67,24),(137,15),(230,32),(292,9),(429,18),(453,32)]:
            rect(x,y,x+1,y+1,'#d5deca')
        rect(371,168,376,176,'#d2b879')
    save(name)
def street(name,seed,kind='street'):
    setup(seed,(151,170,161),(214,190,140));clouds();skyline(189)
    building(-26,32,148,205,'#89988a','#455d5c','#68786d');building(365,46,140,197,'#a4a18c','#536762','#697669')
    for x in [15,49,110,379,459]:vine(x,r.randrange(37,96),r.randrange(53,145))
    poly([(0,270),(121,176),(360,176),(480,270)],'#73796f')
    poly([(137,270),(208,178),(279,178),(343,270)],'#545b58')
    for y in [185,201,225,253]:
        l=(y-178)*.16;rect(242-l,y,244+l,y+3,'#c5b787')
    rect(0,244,117,270,'#53684b');rect(371,239,480,270,'#526849')
    for x in [10,27,100,388,442,473]:bush(x,240,2)
    weeds(263)
    if kind=='school':
        rect(36,102,145,190,'#a8aa8d');rect(45,109,132,135,'#535f55')
        for x in range(49,125,16):rect(x,115,x+10,130,'#929c87')
        rect(89,148,113,190,'#47584e');rect(59,145,82,163,'#6f806c')
    save(name)
def glass(name,seed):
    setup(seed,(157,177,160),(214,201,145));clouds()
    rect(28,67,454,215,'#92a797')
    for x in range(35,460,47):
        rect(x,74,x+42,198,'#bdc6a6');rect(x+2,76,x+39,127,'#a5b9a4')
        line([(x+2,76),(x+40,118)],'#d7d8b4')
        rect(x,64,x+3,216,'#536f64')
    for y in [64,125,194]:rect(26,y,456,y+3,'#577268')
    for x in range(28,455,47):line([(240,5),(x,65)],'#657d70',3)
    poly([(0,240),(75,187),(405,187),(480,240),(480,270),(0,270)],'#6f765c')
    for x in [12,90,340,410]:
        rect(x,205,x+65,232,'#86795c');rect(x,202,x+65,208,'#b0a47e')
        for offset in range(6,64,13):bush(x+offset,201)
    for x in [32,135,290,432]:vine(x,70,110)
    weeds(263);speckles((0,225,480,270),['#8a8868','#59674d','#677359'],130);save(name)
def rail(name,seed,flood=False):
    setup(seed,(84,98,103),(155,167,146))
    rect(0,0,480,48,'#394e50')
    for x in range(0,480,60):
        rect(x,45,x+6,215,'#566e6c');rect(x+7,45,x+13,215,'#83958a')
    for x in range(18,480,83):
        rect(x,23,x+37,26,'#d0d3ad');rect(x+3,27,x+34,28,'#a3b79a')
    rect(0,126,480,130,'#a8ad8d')
    rect(0,180,480,269,'#59645f');rect(0,181,480,185,'#d4b76f')
    poly([(0,231),(220,170),(260,170),(480,231),(480,270),(0,270)],'#3f4947')
    for x in [75,136,344,405]:line([(240+(x-240)*.2,171),(x,270)],'#9d9e83',3)
    for y in [197,211,230,251,267]:line([(0,y),(480,y)],'#303e3d',5)
    rect(24,88,94,117,'#506e75');rect(28,91,90,94,'#bfcbab')
    if flood:
        water(166,'#496f78','#87a5a0')
        for x,y in [(28,196),(188,214),(410,187)]:rect(x,y,x+24,y+3,'#75674f')
    else:
        for x in [3,95,391,460]:vine(x,124,61)
    save(name)
def scrap(name,seed):
    setup(seed,(153,172,156),(225,189,133));clouds();skyline()
    rect(0,190,480,H,'#77755b')
    for _ in range(44):
        x=r.randrange(0,480);y=r.randrange(145,250);w=r.randrange(14,43);h=r.randrange(6,22)
        rect(x,y,x+w,y+h,r.choice(['#8f7258','#b89a69','#626f60','#7c8874','#98735e']));rect(x+3,y+3,x+w-3,y+h-3,'#4d5b50')
    for x in [56,352]:
        rect(x,81,x+7,190,'#706857');line([(x,81),(x+70,115),(x+7,115),(x,81)],'#635c4c',3)
        line([(x+60,115),(x+60,168)],'#4b584e')
    for x in [14,89,412,466]:bush(x,247,2)
    weeds(262);save(name)
def sluice(name,seed,wet):
    setup(seed,(96,118,117),(183,181,139))
    rect(0,0,W,44,'#485d58')
    for x in [22,102,370,450]:
        rect(x,43,x+10,212,'#5d726b');rect(x+10,43,x+14,212,'#9aab94')
    rect(171,74,310,205,'#465d59');rect(181,83,300,200,'#77958b')
    for x in range(182,302,13):rect(x,83,x+3,200,'#3e544f')
    rect(146,98,330,109,'#827e62');rect(234,56,242,96,'#9d805c')
    d.ellipse((219,43,256,80),outline='#a48e60',width=4);line([(237,47),(237,77)],'#a48e60',3)
    rect(0,207,480,H,'#68786a')
    if wet:water(190,'#456f79','#8caaa3')
    else:water(227,'#557576','#93a89b')
    for x in [6,100,455]:vine(x,45,115)
    save(name)
def map_art():
    setup(93,(104,133,117),(160,165,112));rect(0,0,W,H,'#829d81')
    for _ in range(80):
        x=r.randrange(5,465);y=r.randrange(5,255);rect(x,y,x+r.randrange(6,18),y+r.randrange(4,15),r.choice(['#69896b','#789775','#a3aa83']))
    poly([(376,0),(421,0),(409,62),(425,120),(407,180),(433,270),(393,270),(368,183),(386,112),(365,54)],'#5d8286')
    for y in range(4,260,12):rect(389,y,397,y+1,'#8ea6a4')
    for y in [55,128,209]:rect(0,y,380,y+8,'#a9a68b');rect(411,y,480,y+8,'#a9a68b')
    for x in [58,165,278]:rect(x,0,x+7,H,'#a9a68b')
    for x,y in [(27,26),(115,36),(200,62),(313,75),(112,162),(228,176),(320,223),(27,228),(428,180)]:
        rect(x,y,x+32,y+23,'#657a70');rect(x+2,y+2,x+28,y+17,'#a0aa96');rect(x+5,y+4,x+25,y+7,'#778d83')
    for a,b in [((0,200),(380,200)),((250,0),(250,270))]:line([a,b],'#526d68',1)
    save('city-map')
if __name__ == '__main__':
    roof('rooftops',10,'camp');roof('roof-crossing',11,'crossing');roof('highest-tower',12,'tower')
    street('city-limits',1);street('title-city',2);street('school',3,'school');street('east-road',4)
    glass('conservatory',20);glass('growing-beds',21)
    rail('rail-station',30);rail('rail-flooded',31,True)
    scrap('scrapyard',40);sluice('sluice',50,False);sluice('sluice-flooded',51,True)
    roof('canteen',13,'camp');roof('roof-night',10,'camp',True);map_art()
    # Original silhouette, transparent pixel sprite.
    sprite=Image.new('RGBA',(88,106),(0,0,0,0));q=ImageDraw.Draw(sprite)
    q.polygon([(9,93),(15,76),(28,67),(28,45),(21,20),(39,32),(54,30),(71,15),(69,45),(78,57),(74,70),(65,76),(66,96),(57,101),(45,101),(41,86),(35,101),(23,101),(14,98)],fill='#111616',outline='#7f9180')
    q.line([(15,81),(5,64),(7,51),(16,48)],fill='#111616',width=7)
    q.rectangle((38,51,42,53),fill='#c3cbb2');q.rectangle((58,51,62,53),fill='#c3cbb2')
    sprite.resize((352,424),Image.Resampling.NEAREST).save(UI/'player.png')
    print('Generated original pixel scenery and player silhouette')
