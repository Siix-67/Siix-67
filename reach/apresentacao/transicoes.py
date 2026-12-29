"""Põe as transições (Morph, com esbatimento em versões antigas) e fixa pontos e moedas no lugar."""
import re, sys, zipfile, shutil
f = sys.argv[1]; t = f + '.tmp'
MORPH = {3, 4, 5, 7, 8}
def tr(n):
    fade = '<p:transition spd="med"><p:fade/></p:transition>'
    if n not in MORPH: return fade
    return ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
            '<p:transition spd="slow"><p159:morph option="byObject"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
with zipfile.ZipFile(f) as a, zipfile.ZipFile(t, 'w', zipfile.ZIP_DEFLATED) as b:
    for i in a.infolist():
        d = a.read(i)
        m = re.fullmatch(r'ppt/slides/slide(\d+)\.xml', i.filename)
        if m:
            s = d.decode(); assert s.count('</p:clrMapOvr>') == 1
            s = s.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + tr(int(m[1])))
            d = s.encode()
        b.writestr(i, d)
shutil.move(t, f)
