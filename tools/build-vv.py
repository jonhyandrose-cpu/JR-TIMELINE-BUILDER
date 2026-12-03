# Regenera wedding-vv.html (portal de Velvet Vows) desde wedding.html. Correr después de cambiar wedding.html.
import re
s=open('wedding.html').read()
R=[('<title>Your wedding booking · Jonhy & Rose</title>','<title>Su boda · Velvet Vows</title>'),
('<meta property="og:title" content="Your wedding booking · Jonhy & Rose">','<meta property="og:title" content="Su boda · Velvet Vows">'),
('<meta property="og:description" content="Your collection, agreement and booking in one place.">','<meta property="og:description" content="Su paquete, contrato y reserva en un solo lugar.">'),
('https://timeline.jonhyandrosephotography.com/app-icon-512.png?v=14','https://portal.velvetvowsstudio.com/vv-icon-512.png?v=1'),
('/portal-favicon-32.png?v=1','/vv-icon-180.png?v=1'),('sizes="192x192" href="/portal-icon-192.png?v=1"','sizes="180x180" href="/vv-icon-180.png?v=1"'),
('/portal-icon-180.png?v=1','/vv-icon-180.png?v=1'),('content="J&amp;R Wedding"','content="VV Wedding"')]
for a,b in R:
    assert a in s,a; s=s.replace(a,b)
open('wedding-vv.html','w').write('<!-- GENERADO desde wedding.html por tools/build-vv.py: no editar a mano -->\n'+s)
