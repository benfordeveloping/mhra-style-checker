from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
from lxml import etree
from docx import Document
import tempfile
with tempfile.TemporaryDirectory() as td:
 p=Path(td)
 d=Document();d.add_heading('A Study',0);para=d.add_paragraph();para.add_run('Dr. Jones writes about the ');para.add_run('color').bold=True;para.add_run(' of the manuscript. On October 5, 1835, she wrote “the matter is not simple”. The 19th century saw 25% growth.');d.add_paragraph('A second paragraph with two  spaces.');d.add_heading('Bibliography',1);d.add_paragraph('Ellis, Margaret, An Introduction to Literary History (Oxford: Example Press, 2019).');d.add_table(rows=1,cols=1).cell(0,0).text='Table 2';d.save(p/'sample.docx')
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1320,'height':1000});errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.goto('http://localhost:8765');page.locator('#example').click();page.wait_for_selector('.finding');print('example findings:',page.locator('.finding').count());page.screenshot(path=str(p/'example.png'));page.locator('#hart').check();assert page.get_by_role('button',name='Hart’s Rules').count()==1;assert page.locator('.finding').filter(has_text='25%').count()
  page.locator('#file').set_input_files(str(p/'sample.docx'));page.wait_for_function("document.querySelector('#fileName').textContent==='sample.docx'");page.locator('.finding').filter(has_text='color').click();page.locator('#replacement').fill('colour');page.get_by_text('Apply replacement',exact=True).click();assert 'colour' in page.locator('.paper').inner_text();page.locator('#undo').click();assert 'color' in page.locator('.paper').inner_text();page.locator('.finding').filter(has_text='color').click();page.get_by_text('Apply replacement',exact=True).click();assert 'colour' in page.locator('.paper').inner_text()
  with page.expect_download() as f:page.locator('#download').click()
  f.value.save_as(p/'edited.docx');du=Document(p/'edited.docx');assert any('colour' in q.text for q in du.paragraphs);assert any(r.text=='colour' and r.bold for q in du.paragraphs for r in q.runs);assert len(du.tables)==1
  with ZipFile(p/'sample.docx') as a,ZipFile(p/'edited.docx') as b:
   assert set(a.namelist())==set(b.namelist())
   assert all(a.read(n)==b.read(n) for n in a.namelist() if n!='word/document.xml')
   assert b.testzip() is None;assert b'w:highlight' not in b.read('word/document.xml')
  page.screenshot(path='/tmp/mhra-preview.png');print('Round-trip passed, console errors:',errors);assert not errors
  browser.close()
