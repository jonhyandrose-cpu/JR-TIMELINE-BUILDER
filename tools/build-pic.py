# Regenera wedding-pic.html (portal de PIC · Photographer in Cancún) desde wedding.html. Correr después de cambiar wedding.html.
s=open('wedding.html').read()
R=[('<title>Your wedding booking · Jonhy & Rose</title>','<title>PIC · Photographer in Cancún</title>'),
('<meta property="og:title" content="Your wedding booking · Jonhy & Rose">','<meta property="og:title" content="Your booking · PIC · Photographer in Cancún">'),
('<meta property="og:description" content="Your collection, agreement and booking in one place.">','<meta property="og:description" content="Your session, agreement and booking in one place · by Jonhy &amp; Rose.">'),
('https://timeline.jonhyandrosephotography.com/app-icon-512.png?v=14','https://picby.jonhyandrosephotography.com/pic-app-512.png?v=1'),
('/portal-favicon-32.png?v=1','/pic-app-180.png?v=1'),('sizes="192x192" href="/portal-icon-192.png?v=1"','sizes="180x180" href="/pic-app-180.png?v=1"'),
('/portal-icon-180.png?v=1','/pic-app-180.png?v=1'),('content="J&amp;R Wedding"','content="PIC"'),
('<img class="mono" src="/jr-monogram-ink.png?v=1" alt="Jonhy &amp; Rose">','<img class="mono" src="/pic-lockup-white.png?v=1" alt="PIC · Photographer in Cancún">'),
('<div class="k">Jonhy &amp; Rose Photography Studio</div>','<div class="k">by Jonhy &amp; Rose Photography Studio</div>')]
for a,b in R:
    assert a in s,a; s=s.replace(a,b)
open('wedding-pic.html','w').write('<!-- GENERADO desde wedding.html por tools/build-pic.py: no editar a mano -->\n'+s)
