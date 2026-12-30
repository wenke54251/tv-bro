const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveInput, tileInfo, directionalIndex } = require("../app/src/main/assets/pages/home/home-core.js");
const template = "https://www.google.com/search?q=[query]";
test("Chinese and spaced keywords are encoded for the selected engine", () => {
    assert.deepEqual(resolveInput(" B站 4K ", template), {kind:"search",url:"https://www.google.com/search?q=B%E7%AB%99%204K"});
});
test("explicit HTTP(S), bare web domains and private hosts are opened directly", () => {
    for (const [raw, expected] of [
        ["https://www.bilibili.com/", "https://www.bilibili.com/"],
        ["www.bilibili.com", "https://www.bilibili.com/"],
        ["192.168.1.2:8096/web/index.html", "http://192.168.1.2:8096/web/index.html"],
        ["192.168.1.2:443", "http://192.168.1.2:443/"],
        ["nas:5000", "http://nas:5000/"], ["nas.local", "http://nas.local/"],
        ["[fd00::1]:8096", "http://[fd00::1]:8096/"], ["https://192.168.1.2:443", "https://192.168.1.2/"],
        ["10.0.0.2", "http://10.0.0.2/"], ["172.31.0.2", "http://172.31.0.2/"], ["localhost:8000", "http://localhost:8000/"]
    ]) assert.deepEqual(resolveInput(raw, template), {kind:"url",url:expected}, raw);
});
test("invalid addresses, executable schemes and malformed templates do not navigate or search", () => {
    for (const input of ["javascript:alert(1)", "intent://foo", "file:///etc/foo", "data:text/html,foo", "http://", "192.168.1.999", "192.168.1.2:99999", "//nas.local", "user:pw@nas.local", "http://user:pass@192.168.1.3"]) assert.equal(resolveInput(input,template).kind,"invalid",input);
    assert.equal(resolveInput(" ", template).kind,"empty");
    assert.equal(resolveInput("keyword", "javascript:[query]").kind,"invalid");
    assert.equal(resolveInput("keyword", "https://example.org/").kind,"invalid");
});
test("local tile mark uses exact host or a subdomain, not lookalike domain", () => {
    assert.equal(tileInfo({title:"哔哩哔哩",url:"https://www.bilibili.com"}).mark,"B");
    assert.equal(tileInfo({title:"Emby",url:"http://192.168.1.2:8096/"}).subtitle,"192.168.1.2:8096");
    assert.equal(tileInfo({title:"Fake",url:"https://bilibili.com.example.org"}).accent,"neutral");
});
test("D-pad traverses both four and two column layouts", () => {
    for (const cols of [4,2]) {
        const rects = Array.from({length:8}, (_,i)=>({x:100+i%cols*200,y:200+Math.floor(i/cols)*140,width:180,height:120}));
        assert.equal(directionalIndex(rects,0,"right"),1);
        assert.equal(directionalIndex(rects,0,"down"),cols);
        assert.equal(directionalIndex(rects,cols,"up"),0);
        assert.equal(directionalIndex(rects,1,"left"),0);
        assert.equal(directionalIndex(rects,0,"left"),-1);
    }
});
