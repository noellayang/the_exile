"""Original compact pixel alphabet, converted to a local TrueType font."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
# Five-bit rows: a geometric, hand-defined 5×7 alphabet.
rows={
'A':'0E11111F111111','B':'1E11111E11111E','C':'0F10101010100F','D':'1E11111111111E','E':'1F10101E10101F','F':'1F10101E101010','G':'0F10101711110F','H':'1111111F111111','I':'0E04040404040E','J':'0702020212120C','K':'11121418141211','L':'1010101010101F','M':'111B1515111111','N':'11191915131311','O':'0E11111111110E','P':'1E11111E101010','Q':'0E11111115120D','R':'1E11111E141211','S':'0F10100E01011E','T':'1F040404040404','U':'1111111111110E','V':'11111111110A04','W':'11111115151B11','X':'11110A040A1111','Y':'11110A04040404','Z':'1F01020408101F',
'a':'00000E010F110F','b':'10101E1111111E','c':'00000F1010100F','d':'01010F1111110F','e':'00000E111F100F','f':'0608041E040404','g':'00000F11110F010E','h':'10101E11111111','i':'04000C0404040E','j':'020006020202120C','k':'10101214181412','l':'0C04040404040E','m':'00001A15151515','n':'00001E11111111','o':'00000E1111110E','p':'00001E11111E1010','q':'00000F11110F0101','r':'00001619101010','s':'00000F100E011E','t':'04041F04040403','u':'0000111111110F','v':'00001111110A04','w':'0000111115150A','x':'0000110A040A11','y':'00001111110F010E','z':'00001F0204081F',
'0':'0E11131519110E','1':'040C040404040E','2':'0E11010204081F','3':'1E01010601111E','4':'02060A121F0202','5':'1F101E0101110E','6':'0E10101E11110E','7':'1F010204080808','8':'0E11110E11110E','9':'0E11110F01010E',
'.':'00000000000C0C',',':'00000000000C08',':':'000C0C000C0C00',';':'000C0C000C0800','!':'04040404040004','?':'0E110102040004','-':'0000001F000000','_':'0000000000001F','/':'01020404081010','(':'02040808080402',')':'08040202020408',"'":'04040800000000','"':'0A0A0000000000','+':'0004041F040400','=':'00001F001F0000','%':'19190204081313','&':'0C12140C15120D','*':'00150E1F0E1500','[':'0E08080808080E',']':'0E02020202020E','>':'10080402040810','<':'01020408040201',' ':'00000000000000'
}
for ch,base in [('’',"'"),('‘',"'"),('“','"'),('”','"'),('—','-'),('–','-'),('…','.'),('→','>'),('←','<'),('×','x')]:rows[ch]=rows[base]
glyphs={};metrics={};cmap={};order=['.notdef']
def glyph(bits):
 p=TTGlyphPen(None)
 for y in range(0,len(bits),2):
  b=int(bits[y:y+2],16)
  for x in range(5):
   if b&(16>>x):
    a=x*100+30;z=700-y//2*100
    p.moveTo((a,z));p.lineTo((a,z-100));p.lineTo((a+100,z-100));p.lineTo((a+100,z));p.closePath()
 return p.glyph()
glyphs['.notdef']=glyph('1F11111111111F');metrics['.notdef']=(600,0)
for ch,bits in rows.items():
 name='uni%04X'%ord(ch);order.append(name);glyphs[name]=glyph(bits);metrics[name]=(600,30);cmap[ord(ch)]=name
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics);fb.setupHorizontalHeader(ascent=800,descent=-200);fb.setupNameTable({'familyName':'Exile Pixel','styleName':'Regular','uniqueFontIdentifier':'ExilePixelOriginal','fullName':'Exile Pixel','psName':'ExilePixel'});fb.setupOS2(sTypoAscender=800,sTypoDescender=-200,usWinAscent=800,usWinDescent=200);fb.setupPost();fb.save(Path(__file__).resolve().parents[1]/'assets/ui/exile-pixel.ttf')
