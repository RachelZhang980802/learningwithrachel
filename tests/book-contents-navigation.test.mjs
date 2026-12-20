import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {featureLinks} from '../public/western-culture/more/holt-feature-links.js';
import contents from '../public/western-culture/more/in-page-contents.js';

const read = name => JSON.parse(readFileSync(new URL('../public/'+name,import.meta.url),'utf8'));
const library = 'narrative-course/books/library/';
const history = 'western-culture/more/data/';
const writing = readdirSync(new URL('../public/'+library,import.meta.url),{withFileTypes:true})
  .filter(item=>item.isDirectory()).map(item=>item.name);

test('both shelves have clickable contents and valid destinations',()=>{
  assert.equal(writing.length,14);
  for(const book of [...writing,'mythology','holt','mcdougal']){
    const dir=(writing.includes(book)?library:history)+book+'/';
    const manifest=read(dir+'reader.json');
    const chunks=new Set([1,...Object.keys(contents[book]??{}).map(n=>1+Math.floor((n-1)/manifest.chunkSize)*manifest.chunkSize)]);
    const pages=[...chunks].flatMap(n=>read(dir+'spread-'+String(n).padStart(4,'0')+'.json'));
    for(const n of Object.keys(contents[book]??{}))assert.ok(pages.some(p=>p.page===Number(n)),book+' '+n);
    const first=pages.find(p=>p.page===manifest.contents);
    assert.ok(first.links?.length || Object.keys(contents[book]?.[first.page]??{}).length,book);
    for(const page of pages){
      const mapped=contents[book]?.[page.page]??{};
      for(const line of Object.keys(mapped)) assert.ok(page.lines[line]?.text,book+' '+page.page+' '+line);
      for(const target of [...Object.values(mapped),...(page.links??[]).map(link=>link[1])]){
        assert.ok(Number.isInteger(target)&&target>0&&target<=manifest.totalPages,book+' '+target);
      }
    }
  }
  for(const page of [13,14,15]){
    const lines=read(history+'light-and-darkness/page-0'+page+'.json').blocks.flatMap(block=>block.lines);
    assert.ok(lines.some(line=>line.targetPage>15));
  }
});

test('College Writing brief, detailed and rhetorical contents all link to body pages',()=>{
  const dir=library+'college-writing/';
  const {printed}=read(dir+'reader.json');
  const pages=read(dir+'spread-0001.json');
  const links=contents['college-writing'];
  let count=0;
  for(const [n,start,end] of [[5,2,51],[6,0,23],[7,1,62],[8,0,75],[9,2,75],[10,2,75],[11,0,71],[12,0,26],[13,5,29],[14,0,30],[15,0,30]]){
    for(let i=start;i<end;i++){
      const text=pages[n-1].lines[i].text.trim();
      const target=links[n][i];
      assert.ok(target,text);
      const label=text.match(/\s(\d+)$/)?.[1];
      // The printed TOC lists 454, but the paper starts on 455.
      if(n===9&&i>=73){
        assert.equal(target,480);
        assert.equal(printed[target],'455');
      }else if(n<=12&&label)assert.equal(printed[target],label,text);
      if(n<=6){
        if(label)count++;
        else assert.equal(target,links[n][i+1],text);
      }
    }
  }
  assert.equal(count,53);
  assert.equal(links[5][34],485);
  assert.equal(printed[485],'460');
});

test('Holt feature indexes have distinct targets at every row center',()=>{
  const {printed}=read(history+'holt/reader.json');
  for(const [index,count] of [35,56,58,63,52,55,33,28,76].entries()){
    const links=featureLinks(21+index);
    assert.equal(links.length,count,'page '+(21+index));
    for(const [[x,y,w,h],target] of links){
      assert.equal(String(printed[target]),String(target-57));
      assert.ok(x>=0&&y>=0&&x+w<=1&&y+h<=1);
      assert.equal(links.filter(([[l,t,a,b]])=>x+w/2>=l&&x+w/2<=l+a&&y+h/2>=t&&y+h/2<=t+b).length,1);
    }
  }
});
