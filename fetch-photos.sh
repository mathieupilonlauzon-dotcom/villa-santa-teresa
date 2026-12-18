#!/bin/sh
set -u
rm -rf public && mkdir -p public && cp -r index.html back-end.html ancien.html venir.html nouveau.html nouveau-venir.html bz2.css bz2s.css bz2.js i18n.js bz-nav.js img fonts2 contrats vendor public/ 2>/dev/null
mkdir -p public/img/real
UA="BlueZoneSite/1.0 (https://blue-zone-playa-hermosa.vercel.app)"
curl -fsSL -A "$UA" -o public/img/real/arenal.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Arenal_volcano_%2870785p%29_%28cropped%29.jpg/1280px-Arenal_volcano_%2870785p%29_%28cropped%29.jpg" || echo "skip arenal"
curl -fsSL -A "$UA" -o public/img/real/poas.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Poas_crater.jpg/1280px-Poas_crater.jpg" || echo "skip poas"
curl -fsSL -A "$UA" -o public/img/real/irazu.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Irazu_Volcano.JPG/1280px-Irazu_Volcano.JPG" || echo "skip irazu"
curl -fsSL -A "$UA" -o public/img/real/rincon.jpg "https://upload.wikimedia.org/wikipedia/commons/6/60/Rinc%C3%B3nFumarole_Apr2003.jpg" || echo "skip rincon"
curl -fsSL -A "$UA" -o public/img/real/celeste.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Rio_Celeste._Parc_natural_Volcan_Tenorio._Bijagua_de_Upala_-_panoramio_%281%29.jpg/1280px-Rio_Celeste._Parc_natural_Volcan_Tenorio._Bijagua_de_Upala_-_panoramio_%281%29.jpg" || echo "skip celeste"
curl -fsSL -A "$UA" -o public/img/real/monteverde.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Monteverde_bosque.jpg/1280px-Monteverde_bosque.jpg" || echo "skip monteverde"
curl -fsSL -A "$UA" -o public/img/real/tortuguero.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Tortuguero_Nationalpark.jpg/1280px-Tortuguero_Nationalpark.jpg" || echo "skip tortuguero"
curl -fsSL -A "$UA" -o public/img/real/puertoviejo.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Puerto_Viejo_de_Talamanca.jpg/1280px-Puerto_Viejo_de_Talamanca.jpg" || echo "skip puertoviejo"
curl -fsSL -A "$UA" -o public/img/real/manuel.jpg "https://upload.wikimedia.org/wikipedia/commons/6/69/Manuel_antonio_06_april_2005.jpeg" || echo "skip manuel"
curl -fsSL -A "$UA" -o public/img/real/corcovado.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Sirena_Station_at_Corcovado_National_Park_Costa_Rica.jpg/1280px-Sirena_Station_at_Corcovado_National_Park_Costa_Rica.jpg" || echo "skip corcovado"
curl -fsSL -A "$UA" -o public/img/real/tamarindo.jpg "https://upload.wikimedia.org/wikipedia/commons/2/22/Beach_Tamarindo%2C_Costa_Rica.jpg" || echo "skip tamarindo"
curl -fsSL -A "$UA" -o public/img/real/croco.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/American_Crocodile_in_Tarcoles_river%2C_Costa_Rica_%281%29.jpg/1280px-American_Crocodile_in_Tarcoles_river%2C_Costa_Rica_%281%29.jpg" || echo "skip croco"
curl -fsSL -A "$UA" -o public/img/real/tarcoles.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Tarcoles_River.jpg/1280px-Tarcoles_River.jpg" || echo "skip tarcoles"
curl -fsSL -A "$UA" -o public/img/real/montefall.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Waterfall_in_Montezuma_-_panoramio.jpg/1280px-Waterfall_in_Montezuma_-_panoramio.jpg" || echo "skip montefall"
curl -fsSL -A "$UA" -o public/img/real/fortuna.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/La_Fortuna_Waterfall_Pool.jpg/1280px-La_Fortuna_Waterfall_Pool.jpg" || echo "skip fortuna"
curl -fsSL -A "$UA" -o public/img/real/nauyaca.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/2006-08-12_Nauyaca_Waterfalls-Cataratas_Nauyaca_%28Costa_Rica%29.jpg/1280px-2006-08-12_Nauyaca_Waterfalls-Cataratas_Nauyaca_%28Costa_Rica%29.jpg" || echo "skip nauyaca"
curl -fsSL -A "$UA" -o public/img/real/llanos.jpg "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Llanos_de_Cortes.JPG/1280px-Llanos_de_Cortes.JPG" || echo "skip llanos"
ls -la public/img/real
exit 0
