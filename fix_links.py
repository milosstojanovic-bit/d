import re
with open('linija.html','r',encoding='utf-8') as f:
    s=f.read()
s=re.sub(r'href="index\.html#prevoznik-[^"]*"','href="redovi-voznje.html"',s)
with open('linija.html','w',encoding='utf-8') as f:
    f.write(s)
print('done')
