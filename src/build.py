from pathlib import Path
import re
root=Path(__file__).parent
html=(root/'index.html').read_text()
modules=[]
for f in ['zip.mjs','document.mjs','rules.mjs','app.mjs']:
 s=(root/f).read_text()
 s=re.sub(r'^import .*?;\n','',s,flags=re.M)
 s=re.sub(r'^export \{.*?\};\n','',s,flags=re.M)
 s=re.sub(r'^export (?=class |function )','',s,flags=re.M)
 # Module scope avoids naming clashes between original imports/variables.
 modules.append(s)
# bundle in one script; existing names are not conflicting except 'all' helper and local variable names.
out=html.replace('<script type="module" src="./app.mjs"></script>','<script type="module">\n'+'\n'.join(modules).replace('</script','<\\/script')+'\n</script>')
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'index.html').write_text(out)
