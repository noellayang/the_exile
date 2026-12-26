"""Original pixel artwork for the Saffron City chapter."""
import make_scenery as m
from PIL import ImageFont
import math
R=m.rect;L=m.line;P=m.poly;B=m.bush;V=m.vine;S=m.save
def flowers(x,y):
    L([(x,y),(x,y-7)],'#526b52',1)
    R(x-2,y-9,x+3,y-5,m.r.choice(['#9160a2','#a977b5','#d0a6c7','#e0c0cf']))
    R(x,y-8,x+1,y-7,'#ebd4ac')
def garden(wet=False):
    m.setup(501,(165,192,181),(218,200,170))
    R(0,52,480,202,'#8caaa2')
    # Panoramic glass panes, oxidised iron, vines and missing roof.
    for x in range(0,480,43):
        R(x+3,58,x+40,187,m.r.choice(['#bed1c0','#b5cdbd','#a5c1ba','#d1d5b2']))
        L([(x+6,64),(x+35,99)],'#dce5cd',2)
        R(x,45,x+3,208,'#4e7773')
    for y in [53,112,191]:R(0,y,480,y+3,'#536f68')
    for x in range(0,481,43):L([(240,0),(x,53)],'#557871',2)
    R(0,206,480,270,'#677a65')
    P([(165,270),(225,190),(253,190),(325,270)],'#a7a18a')
    for x,y in [(15,193),(90,200),(345,193),(414,204)]:
        R(x,y,x+51,y+34,'#7c7760');R(x-2,y-3,x+53,y+2,'#d0b5a1')
        for i in range(9):flowers(x+3+i*5,y-7-m.r.randrange(0,6))
        B(x+24,y-11,1)
    # Lily beds, tree in front of glass.
    for x,y in [(62,153),(400,155)]:
        R(x,y-55,x+8,y+51,'#77745b');B(x+4,y-60,3);B(x-19,y-41,2);V(x+10,y-49,70)
    for _ in range(100):
        x=m.r.randrange(480);y=m.r.randrange(221,270)
        if not 170<x<320:flowers(x,y)
    if wet:m.water(178,'#557e83','#a4b5ad');R(80,199,109,201,'#987f6a')
    S('glass-flooded' if wet else 'conservatory')
def rusty(wet=False):
    m.setup(502,(190,154,123),(222,175,120));m.clouds(18);m.skyline(165)
    R(0,174,480,270,'#9d765d')
    # Tall heaps of machinery, old truck bodies and cranes.
    for x,y,w,h in [(8,166,115,50),(35,132,90,36),(332,143,133,78),(359,107,101,36),(121,183,65,34)]:
        R(x,y,x+w,y+h,'#8b6755');R(x+5,y+5,x+w-8,y+h-7,'#594f4c')
        for xx in range(x+8,x+w-12,16):R(xx,y+8,xx+8,y+h-9,'#ac8160')
        R(x-3,y-3,x+w+2,y,'#c19669')
    for x in [50,361]:
        L([(x,170),(x,49),(x+65,81),(x,81)],'#715641',4);L([(x+57,81),(x+57,154)],'#56544b');R(x+52,151,x+62,155,'#ba9a72')
    for x,y in [(25,240),(116,227),(392,235),(452,220),(315,255)]:
        m.d.ellipse((x,y,x+23,y+19),fill='#464647',outline='#826c58',width=3);m.d.ellipse((x+7,y+5,x+16,y+13),fill='#a18b73')
    for _ in range(35):
        x=m.r.randrange(480);y=m.r.randrange(211,270);R(x,y,x+m.r.randrange(3,10),y+2,m.r.choice(['#c2a38a','#776054','#d7c1a1','#68534c']))
    m.weeds(265)
    if wet:m.water(174,'#667e85','#aeb7ad')
    S('scrap-flooded' if wet else 'scrapyard')
def railway(wet=False):
    m.setup(503,(52,67,75),(112,155,155))
    R(0,0,480,46,'#293a49')
    # Receding tiled tunnel & cold lamps.
    P([(0,43),(202,98),(202,196),(0,270)],'#526b72');P([(480,43),(278,98),(278,196),(480,270)],'#526b72')
    R(202,98,278,196,'#263e49')
    for x in [21,86,149,330,394,454]:
        R(x,49,x+7,216,'#7e9596');R(x,49,x+18,53,'#94aeb1')
    for y in [77,114,150]:L([(0,y),(198,100+(y-77)//3)],'#8baba6',1);L([(480,y),(282,100+(y-77)//3)],'#8baba6',1)
    R(0,184,480,269,'#627b79');P([(58,270),(218,170),(259,170),(424,270)],'#334751')
    for x in [104,164,316,376]:L([(240+(x-240)*.16,170),(x,270)],'#acb0a0',3)
    for y in [195,209,230,252,269]:L([(94,y),(386,y)],'#273e45',3)
    for x,y in [(45,48),(184,74),(284,74),(418,48)]:R(x,y,x+23,y+4,'#c0e0d1');R(x+3,y+6,x+20,y+7,'#8dbab4')
    R(19,111,94,131,'#304b60');R(24,115,85,118,'#bcd7c5')
    for _ in range(32):
        x=m.r.randrange(480);y=m.r.randrange(185,265);R(x,y,x+12,y+1,'#749994')
    if wet:m.water(155,'#3e6779','#8cabae')
    S('rail-flooded' if wet else 'rail-station')
def cemetery(night=False):
    m.setup(504,(66,86,117) if night else (181,193,180),(124,137,153) if night else (218,201,163))
    if night:
        for x,y in [(40,20),(116,31),(228,12),(350,23),(419,8)]:R(x,y,x+1,y+1,'#e9dcb8')
        m.d.ellipse((371,19,398,46),fill='#dad6bb')
    else:m.clouds(22)
    m.skyline(149);R(0,150,480,270,'#566758' if night else '#84906f')
    P([(170,270),(232,146),(253,146),(331,270)],'#8a8e77' if night else '#b6b39a')
    for x in [6,462]:
        R(x,38,x+12,219,'#4d5149');B(x+8,45,4);B(x+25,72,3)
    for x,y in [(33,170),(84,205),(126,161),(310,162),(357,214),(416,173),(60,239),(398,244)]:
        R(x-3,y,x+27,y+6,'#5b675f');R(x,y-24,x+23,y,'#a0a99a' if night else '#c3c4ad');R(x+4,y-28,x+19,y-24,'#bfc2ab');R(x+4,y-16,x+19,y-14,'#717b76');R(x+5,y-10,x+17,y-9,'#717b76')
    R(94,200,104,202,'#665949');L([(101,201),(106,194)],'#4f7455');R(104,191,108,195,'#9d5667')
    m.weeds(258);S('cemetery-night' if night else 'cemetery')
def mud():
    m.setup(506,(43,55,57),(92,93,74));R(0,39,480,67,'#394849');R(0,195,480,270,'#615d48')
    R(130,33,350,200,'#313f3f')
    for x in range(135,351,19):R(x,37,x+5,201,'#81908a')
    R(131,104,350,109,'#71827a');R(270,120,284,130,'#b89d65')
    for x in [20,405]:V(x,45,95)
    for _ in range(50):
        x=m.r.randrange(480);y=m.r.randrange(205,270);R(x,y,x+20,y+2,'#79745e')
    S('mud-chambers')
def sign():
    m.setup(507,(157,181,177),(213,196,148));m.skyline(170);R(0,206,480,270,'#647b58');R(154,113,165,251,'#7f7e69');R(315,113,326,251,'#7f7e69')
    R(71,28,412,165,'#3d5952');R(77,34,406,159,'#dde2c3');R(82,39,401,154,'#426c5e')
    font=ImageFont.truetype(str(m.UI/'exile-pixel.ttf'),26);small=ImageFont.truetype(str(m.UI/'exile-pixel.ttf'),19)
    for text,y,f in [('WELCOME TO',49,font),('SAFFRON CITY!',82,font),('We welcome you.',123,small)]:
        x=(480-m.d.textlength(text,font=f))/2;m.d.text((int(x),y),text,font=f,fill='#e7e8c9',stroke_width=0)
    for x in [79,405]:V(x,36,105)
    S('road-sign')
def city_map(wet=False):
    m.setup(508,(102,135,117),(146,155,114));R(0,0,480,270,'#87977b')
    # Distinct neighbourhoods with pictorial icons, water and raised roads.
    P([(375,0),(421,0),(408,68),(430,123),(414,180),(444,270),(396,270),(374,183),(391,113),(369,57)],'#63929a')
    for x in [61,165,278]:R(x,0,x+8,270,'#b8b49a')
    for y in [50,126,207]:R(0,y,380,y+8,'#b8b49a');R(418,y,480,y+8,'#b8b49a')
    # cemetery stone clusters
    for x,y in [(21,17),(43,28),(57,11)]:R(x,y,x+10,y+12,'#b9c2ad');R(x+2,y-2,x+8,y,'#d0d4bb')
    # botanical garden purple beds
    R(72,70,124,106,'#5d8572');R(77,75,119,101,'#bdcba5')
    for x in range(81,119,8):R(x,80,x+3,98,'#9d7d9c')
    # roofs and rooftop bridges
    for x,y,h in [(163,18,35),(196,43,41),(250,74,29),(324,14,39)]:
        R(x,y,x+35,y+h,'#586e6f');R(x+3,y+3,x+31,y+h-5,'#aab8a4');R(x+7,y+8,x+27,y+13,'#738b84')
    L([(196,50),(254,86)],'#c4a987',3)
    # rails
    for yy in [184,191,198]:L([(97,yy),(215,yy)],'#4e6672',2)
    for x in range(105,216,12):L([(x,180),(x,201)],'#a9a08c')
    # rust orange yard
    for x,y in [(280,178),(304,186),(329,166),(316,212)]:R(x,y,x+20,y+15,'#a67e61');R(x+3,y+3,x+17,y+11,'#676359')
    for _ in range(70):
        x=m.r.randrange(480);y=m.r.randrange(270)
        if x%100<20 and y%70<20:B(x,y,1)
    if wet:
        # Deliberately mark the lower districts blue; raised roofs and cemetery stay above.
        for poly in [[(0,70),(142,70),(145,126),(0,127)],[(0,160),(228,160),(228,270),(0,270)],[(240,145),(480,145),(480,270),(240,270)]]:
            P(poly,'#638c93')
        for y in [86,106,171,194,222,250]:
            for x in range(15,460,55):
                if y>160 or x<145:R(x,y,x+16,y+1,'#94b2b2')
    S('city-map-flooded' if wet else 'city-map')
garden();garden(True);rusty();rusty(True);railway();railway(True);cemetery();cemetery(True);mud();sign();city_map();city_map(True)
print('Saffron scenery complete.')
