/*
 * Downloads the site's stock photos into images/stock/ and writes tools/photo-credits.md.
 *
 *   node tools/fetch-photos.js
 *
 * Photos already in the folder are skipped. To swap one, change its line and delete the old file.
 */
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "..", "images", "stock");

// name, Unsplash photo ID (its page), Unsplash file, width
const unsplash = [
  ["villa-pool", "hHz4yrvxwlA", "1613490493576-7fde63acd811", 2000],
  ["villa-timber", "AMSUrAVUW5I", "1717356280846-eaef82389e30", 1100],
  ["villa-garden", "y3_AHHrxUBY", "1613977257365-aaae5a9817ff", 1100],
  ["villa-terrace", "Id7u0EkTjBE", "1613977257363-707ba9348227", 2000],
  ["villa-courtyard", "ylyn5r4vxcA", "1602343168117-bb8ffe3e2e9f", 1100],
  ["villa-two-floor", "_TPTXZd9mOo", "1580587771525-78b9dba3b914", 1400],
  ["villa-entrance-path", "eLG6MsOeupk", "1762811054947-605b20298615", 2000],
  ["villa-stone-path", "BWwOd21Y6mk", "1704457030816-6b9b08d1bb08", 1400],
  ["driveway-pavers", "EwK0ffzuUCk", "1596204655484-2c0974da73a3", 2000],
  ["driveway-garage", "d8BtfkjokWc", "1783125127122-086898d94d7a", 1400],
  ["driveway-gate", "b9rpIUNQT4I", "1548425603-8ac3fa97518b", 1100],
  ["dubai-business-bay", "cxtmm36ItkQ", "1721804222969-e15023a77eef", 2000],
  ["dubai-skyline", "1FuwIHTJL0A", "1721807790086-f1a639b15986", 2000],
  ["dubai-crane-burj", "O8IjeygwJlc", "1739900345763-391d9b62c938", 1100],
  ["dubai-crane-towers", "zIZrsa2eYF0", "1707057611832-8e1d82e8d958", 1100],
  ["office-towers", "z01PDy9SGeY", "1723120891962-0e7de4050a13", 1100],
  ["tower-under-construction", "HqPtwGDJmvU", "1797132233760-eb03ccaf36cc", 2000],
  ["apartments-balconies", "jruYzlGIh2E", "1576423595181-a9dd5473f108", 1100],
  ["street-level-units", "6jyE8JSjqKw", "1667238002143-b5e117168e98", 1100],
  ["finished-kitchen", "uUNm0_e1kFo", "1719474815671-08411b0ea840", 1400],
  ["excavator", "5KyUqQWep5g", "1783753445140-7de87b0e90f3", 1400],
  ["concrete-pour", "TtX79Vkm8gs", "1574757987642-5755f0839101", 1100],
  ["rebar-fixing", "jYNvXKTUYvs", "1582540730843-f4418d96ccbe", 1600],
  ["rebar-team", "t5j-XCZDSfw", "1667207591431-0366faabde1a", 1100],
  ["concrete-frame", "PlBsJ5MybGc", "1508450859948-4e04fabaa4ea", 1100],
  ["steel-frame-roof", "LUA_8laIKCo", "1651150538399-3bd977cb30c0", 1100],
  ["steel-frame-shed", "kw4rv8og5W8", "1651855833979-80d8d469cc33", 2000],
  ["steel-structure-site", "0djnSflGkow", "1726087167125-03c390694a03", 1400],
  ["warehouse-floor", "hnMqVv0EkRc", "1772300704502-410f0fbd43bb", 2000],
  ["warehouse-coating", "lXJp_XFNJ9U", "1772209415876-76ea6cbc2f0c", 1400],
  ["warehouse-hall", "3lkaszxWfGc", "1771530789155-b1f03fbf82b5", 2000],
  ["warehouse-team", "68E-dFpOF0g", "1772299121503-cd62a57e3a26", 1400],
  ["office-corridor", "yWwob8kwOCk", "1497366754035-f200968a6e72", 2000],
  ["office-partitions", "rSpMla5RItA", "1497366412874-3415097a27e7", 1400],
  ["office-glass-room", "NAAzLhJEN8s", "1705909773171-4ba952b9c0af", 1100],
  ["office-open-plan", "fftMS_6sRHo", "1700809888987-cf2b29ecbd2c", 1400],
  ["office-meeting-room", "fxIcYymZHJg", "1706074740295-d7a79c079562", 2000],
  ["shop-counter", "qFSjZ0CVsFI", "1769986929344-e7960cd2f1d4", 1100],
  ["shop-display", "8GQdhlE-aq8", "1710750483431-d8eb4312d971", 1100],
  ["shop-pendants", "gHrgeeCCkYA", "1598959652545-c0230cdbb01f", 1100],
  ["shop-green-tiles", "tNgOIJ6CTjM", "1745937745692-273bbd37b601", 2000],
  ["shop-timber", "oSH3bcLnpPU", "1788404805053-6333ed913a5e", 1100],
  ["plans-review", "3QzMBrvCeyQ", "1608303588026-884930af2559", 1100],
  ["plans-drawing", "HtBlQdxfG9k", "1503387762-592deb58ef4e", 2000],
  ["plans-stack", "fNxmdlYHRm8", "1762146828422-50a8bd416d3c", 1100],
];
// name, Pixabay page, Pixabay file (1280 px is the largest size without an account)
const pixabay = [
  ["paving-blocks", "concrete-blocks-construction-work-6582297", "2021/08/29/03/37/concrete-blocks-6582297"],
  ["paving-laying", "pave-composite-stones-hand-work-4212229", "2019/05/18/18/24/pave-4212229"],
  ["paving-herringbone", "paving-stone-paving-brick-street-2995324", "2017/12/03/17/22/paving-stone-2995324"],
  ["paving-grey-pattern", "pavement-flooring-paving-stones-3341689", "2018/04/22/17/21/patch-3341689"],
  ["villa-row", "architecture-single-family-home-3383067", "2018/05/08/13/44/architecture-3383067"],
  ["site-plan-check", "architect-plan-construction-3979490", "2019/02/06/16/32/architect-3979490"],
  ["floor-plan", "floor-plan-construction-building-1857175", "2016/11/24/20/30/floor-plan-1857175"],
  ["steel-workshop", "factory-building-warehouse-industry-377580", "2014/06/26/00/40/factory-building-377580"],
  ["steel-roof-trusses", "architecture-construction-roof-1857097", "2016/11/24/19/54/architecture-1857097"],
];

const jobs = [
  ...unsplash.map(([n, id, f, w]) => [`${n}.webp`, `https://images.unsplash.com/photo-${f}?w=${w}&q=62&fm=webp&fit=max`, `https://unsplash.com/photos/${id}`]),
  ...pixabay.map(([n, page, f]) => [`${n}.jpg`, `https://cdn.pixabay.com/photo/${f}_1280.jpg`, `https://pixabay.com/photos/${page}/`]),
];

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const fetchOne = async ([file, url]) => {
    const out = path.join(DIR, file);
    if (fs.existsSync(out)) return;
    const res = await fetch(url);
    if (!res.ok || !(res.headers.get("content-type") || "").startsWith("image/")) {
      console.error(`FAILED ${res.status} ${file}`);
      process.exitCode = 1;
      return;
    }
    fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
    console.log(`${file} ${Math.round(fs.statSync(out).size / 1024)} KB`);
  };
  // Six at a time
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) await fetchOne(queue.shift());
  }));
  fs.writeFileSync(
    path.join(__dirname, "photo-credits.md"),
    `# Stock photos in images/stock\n\nFree to use under the Unsplash License and the Pixabay Content License.\n\n- video/hero-site.mp4, video/hero-site-small.mp4, hero-site.jpg (Home hero, not fetched by this script): https://pixabay.com/videos/construction-site-construction-worker-42926/\n${jobs.map(([f, , page]) => `- ${f}: ${page}`).join("\n")}\n`,
  );
})();
