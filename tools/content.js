/* All page wording, taken from "CDB Website Content update". Edit here, then run: node tools/build-pages.js */

const services = [
  {
    slug: "villa-construction",
    name: "Villa and residential construction",
    problem: "I have villa drawings and an empty plot.",
    card: "You bring approved drawings and a plot. We bring the build, from the first footing to the last tile.",
    image: "stock/villa-timber.webp",
    alt: "Modern villa with timber cladding beside a pool",
    // cover: the wide opening photo; it fades into `image` as it shrinks
    cover: ["stock/villa-pool.webp", "White modern villa with timber ceilings beside a pool"],
    reverseHero: true, // opens with the small photo and text, then the photo grows to full screen
    title: "Villa Construction in Dubai | CDB Contracting LLC",
    description:
      "Villas and residential blocks in Dubai, built from your approved drawings, from foundation to final finish.",
    heading: "Your villa, built from the drawings you approved",
    intro: [
      "Picture month five. The walls are up, and the kitchen company asks where the water points are. Nobody marked them, so a finished wall gets cut open. Most villa stress comes from moments like this one.",
      "We build private villas, condominiums and residential blocks from your approved drawings. We plan the finishes while the structure is still on paper, so walls are not opened twice. Hire us for the structure only, or for the full home.",
    ],
    icons: ["fa-house-chimney", "fa-building", "fa-archway"],
    what: [
      ["Private villas", "Foundation, frame, walls and finishes in one work order."],
      ["Condominiums and residential blocks", "Floors repeat, and so do mistakes. We set the inspection points early, so a fault is caught on the first floor and not the fifth."],
      ["Façades and boundary walls", "Planned with the villa, so levels, gates and drains meet where they should."],
    ],
    settle: [
      "Who buys the tiles, doors, kitchen and bathroom fittings? This moves the price more than most owners expect.",
      "Is the boundary wall, driveway or pool part of the job?",
      "Which drawings are approved, and which are still changing?",
    ],
    send: "plot location, the drawings you have, the finish level you want and your move-in date.",
    ask: [
      ["Can you start before the permit is out?", "We can review drawings and plan. Site work waits for the building permit and its demarcation certificate, which fixes the plot limits."],
      ["Can you build an extra room or annex at my villa?", "Send us the drawings and photos. Adding an annex to a finished villa needs its own permit, so we first agree who applies."],
      ["Can I hire you for the structure only?", "Yes. We write down the exact point where our work stops, so the next team knows what it is getting."],
    ],
  },
  {
    slug: "commercial-industrial-construction",
    name: "Commercial and industrial buildings",
    problem: "My goods need a bigger building.",
    card: "Shops, offices, warehouses and workshops, planned from the truck, the shelf and the customer backwards.",
    image: "stock/office-towers.webp",
    alt: "Glass office towers seen from the street",
    // cover: the wide opening photo; it fades into `image` as it shrinks
    cover: ["stock/dubai-business-bay.webp", "Business Bay in Dubai seen from above"],
    title: "Commercial and Warehouse Construction Dubai | CDB",
    description:
      "Offices, shops, warehouses and workshops in Dubai, planned around how the building will be used.",
    heading: "Buildings planned around what happens inside them",
    intro: [
      "A shop lives on its front door. A warehouse lives on its loading area. An office lives on how people move through it. Three buildings, three different first questions.",
      "So before we talk about concrete, we ask what will happen inside: what you store, what drives in, and how many people work there. Then we build the structure to Dubai building rules.",
    ],
    icons: ["fa-shop", "fa-warehouse", "fa-layer-group"],
    what: [
      ["Offices and shops", "New buildings for staff and customers. We can plan the inside fit-out in the same job."],
      ["Warehouses and workshops", "Truck turning space, door height, racking and machine positions are settled before the foundations."],
      ["Foundations, frames and slabs", "The main structure from your engineer’s drawings. You can hire us for this part alone."],
    ],
    settle: [
      "What is the heaviest thing that will stand or drive on the floor?",
      "How will trucks reach the building, during the build and after?",
      "Do you need one part open before the rest is finished?",
    ],
    send: "plot location, drawings, what the building is for and your target opening date.",
    ask: [
      ["Do you also do the warehouse floor?", "Yes, and it is best to decide it early. Racking legs and forklift lanes affect the slab design."],
      ["Is a steel shed quicker than a concrete building?", "It can be, for simple storage. Tell us the size and use, and we will talk through both."],
    ],
  },
  {
    slug: "civil-external-works",
    name: "Civil and external works",
    problem: "Water sits on my plot after rain.",
    card: "Clearing, digging, filling and levelling, plus the drains and kerbs that stop water sitting at your door.",
    image: "stock/excavator.webp",
    alt: "Excavator levelling the ground on a building site",
    title: "Civil and External Works in Dubai | CDB Contracting",
    description:
      "Site clearing, excavation, levelling, drainage, kerbs and boundary walls in Dubai.",
    heading: "The ground decides how the rest of the job goes",
    intro: [
      "The cheapest day to fix a ground problem is before the building sits on it. Later, the same problem shows up as a cracked wall, a sinking path or a pool of water at the gate after one night of rain.",
      "We clear the plot, dig, fill and level it, then finish the drains, kerbs and boundary walls around the building.",
    ],
    icons: ["fa-map-location-dot", "fa-truck-monster", "fa-water"],
    what: [
      ["Clearing and setting out", "Old walls, waste and trees go first. Then we mark the position and levels from your drawings."],
      ["Excavation, filling and levelling", "We fill in layers and compact each one, because loose fill keeps sinking after you move in."],
      ["Drainage, kerbs and boundary walls", "Water needs a planned way out. We check the plot level against the road before we set any kerb."],
    ],
    settle: [
      "Is there a soil report? If not, who will arrange it?",
      "Where does the dug-out soil go, and who pays for the trucks?",
      "Could there be ground water? In Dubai, pumping it out of a site needs its own approval.",
    ],
    send: "site location, plot size and photos of the ground from all four sides.",
    ask: [
      ["Can I hire you only to clear and level my plot?", "Yes, even if another contractor will do the building."],
      ["Does summer slow the work?", "It changes the day. From 15 June to 15 September, outdoor work in direct sun stops from 12:30 pm to 3:00 pm. We build the plan around those hours."],
    ],
  },
  {
    slug: "interlock-paving",
    name: "Interlock paving",
    problem: "My driveway has sunk where I park.",
    card: "Driveways and parking that stay flat where the wheels turn, not only on handover day.",
    image: "stock/paving-blocks.jpg",
    alt: "Gloved hand picking up concrete paving blocks",
    title: "Interlock Paving in Dubai | CDB Contracting LLC",
    description:
      "Interlock paving in Dubai for driveways, parking, walkways and plazas, with custom patterns and edging.",
    heading: "Paving that stays flat where the wheels turn",
    intro: [
      "Look at an old driveway in the late afternoon sun. You will see two long dips where the car passes every day. The blocks are usually fine. The base under them gave way.",
      "That is why our first question is about weight, and colour comes second. A garden path, a family driveway and a delivery yard each need a different base.",
    ],
    icons: ["fa-square-parking", "fa-person-walking", "fa-border-all"],
    what: [
      ["Driveways and parking", "Built for turning wheels, which push blocks sideways as well as down."],
      ["Walkways and plazas", "Even underfoot, with a slope that clears water before it becomes a slip."],
      ["Patterns and edging", "You choose the shape, colour and pattern. The edging locks everything in, so we never treat it as an extra."],
    ],
    settle: [
      "Will people, cars or trucks use it? As a guide, 60 mm blocks suit walking areas and 80 mm suit cars.",
      "Which way should the water run?",
      "Does old paving have to come out first?",
    ],
    send: "the area in square metres, a few photos and what will drive on it.",
    ask: [
      ["My paving has sunk in one place. Do I need to replace it all?", "Often not. We lift the sunk part and look at the base. If only that part failed, only that part needs the work."],
      ["How do I know the blocks are good?", "Ask for the Dubai Central Laboratory certificate for the block. We agree the block with you before ordering."],
      ["Can I still park at home during the work?", "Usually on the part we are not laying. Tell us how many cars you have, and we will plan it in sections."],
    ],
  },
  {
    slug: "concrete-flooring-epoxy",
    name: "Concrete flooring and epoxy",
    problem: "Dust from the floor gets on our stock.",
    card: "Floors for forklifts, racking and oil drips. Concrete, screed and epoxy.",
    image: "stock/warehouse-coating.webp",
    alt: "Workers on a partly coated warehouse floor",
    // cover: the wide opening photo; it fades into `image` as it shrinks
    cover: ["stock/warehouse-floor.webp", "Empty warehouse with a glossy coated floor"],
    title: "Epoxy and Concrete Flooring in Dubai | CDB Contracting",
    description:
      "Warehouse concrete floors, screed and epoxy coating in Dubai for warehouses, factories and parking.",
    heading: "Your floor takes more punishment than your walls",
    intro: [
      "A forklift turns in the same spot forty times a day. A racking leg puts a heavy load on a space the size of your hand. Then someone spills oil. An ordinary floor will not take that for long.",
      "We do the concrete floor, the screed and the epoxy. You can hire us for one layer or for all three.",
    ],
    icons: ["fa-warehouse", "fa-ruler-horizontal", "fa-fill-drip"],
    what: [
      ["Warehouse concrete floors", "Joints are placed away from forklift lanes where the design allows, because joints are where floors break first."],
      ["Screed works", "An even, level surface over the slab, ready for tiles, vinyl or epoxy."],
      ["Epoxy coating", "Easy to wash and dust-free. Good for warehouses, workshops and parking."],
    ],
    settle: [
      "What moves on the floor, and what stands still on it?",
      "Is there damp, oil, cracking or an old coating now?",
      "How many days can the area stay empty?",
    ],
    send: "floor area, clear photos of the worst part and the days you can close.",
    ask: [
      ["My new slab looks dry. Can the epoxy go on now?", "Looks can fool you. New concrete is normally left at least 28 days and then checked for moisture before epoxy."],
      ["Why did my last epoxy peel?", "Usually damp in the slab, or poor surface preparation. So we write the preparation work into the price, where you can see it."],
      ["Can we keep part of the warehouse open?", "Tell us which areas you can empty and when. We will plan the floor in sections."],
    ],
  },
  {
    slug: "steel-shuttering",
    name: "Steel and shuttering",
    problem: "I need a rebar team before the next pour.",
    card: "The rebar and formwork nobody sees after the pour, plus steel sheds.",
    image: "stock/rebar-team.webp",
    alt: "Two workers fixing steel bars in a foundation",
    cover: ["stock/rebar-fixing.webp", "Worker fixing a large mat of steel bars"],
    title: "Rebar and Shuttering Works in Dubai | CDB Contracting",
    description:
      "Rebar cutting and fixing, formwork for columns and slabs, and steel structures and sheds in Dubai.",
    heading: "Right before the pour, because after it is too late",
    intro: [
      "Concrete hides everything. Once it is poured, a missing bar or a leaning form stays there for the life of the building. The only useful time to check is before the truck arrives.",
      "We cut and fix the rebar, set the formwork and leave time for your engineer to inspect. You can hire us for this work alone.",
    ],
    icons: ["fa-bars-staggered", "fa-table-columns", "fa-industry"],
    what: [
      ["Rebar cutting and fixing", "Bar size, spacing and cover follow your structural drawings."],
      ["Formwork for columns and slabs", "Straight, tight and well propped. If a form moves by a few centimetres, the column is wrong for good."],
      ["Steel structures and sheds", "Frames for storage, workshops and covered areas."],
    ],
    settle: [
      "Who supplies the steel and the formwork?",
      "Who inspects before each pour, and how much notice do they need?",
      "Where can steel be stored, and is there a crane on site?",
    ],
    send: "structural drawings, bar bending schedule if ready, site location and pour dates.",
    ask: [
      ["What happens if the inspector finds a problem?", "We correct it before the pour. This is why the inspection and the concrete truck should not be booked for the same hour."],
      ["Can you do the concrete as well?", "Yes. We build foundations, frames and slabs, so all of it can sit in one agreement."],
    ],
  },
  {
    slug: "renovation-fit-out",
    name: "Renovation and fit-out",
    problem: "We are moving office and the space is empty.",
    card: "New offices, shops and homes inside buildings where other people are still working and living.",
    image: "stock/office-glass-room.webp",
    alt: "Private office behind a glass partition",
    // cover: the wide opening photo; it fades into `image` as it shrinks
    cover: ["stock/office-corridor.webp", "Office corridor with black-framed glass partitions"],
    title: "Office Fit-Out and Renovation in Dubai | CDB Contracting",
    description:
      "Office fit-out, home renovation, maintenance and repairs in Dubai, even in occupied buildings.",
    heading: "Fit-out in a building that never stops",
    intro: [
      "The drawings are ready and the team is at the door. Then security asks for a permit nobody has, or the glass panels do not fit in the lift. In a working building, this is how fit-outs lose their first week.",
      "So we start with the building manager: working hours, lift size, unloading area and paperwork. The tools come after.",
    ],
    icons: ["fa-briefcase", "fa-paint-roller", "fa-screwdriver-wrench"],
    what: [
      ["Office fit-out", "Partitions, floors and interior finishes, planned around your desks and meeting rooms."],
      ["Home renovation", "One room or the full home. We mark what stays and protect it before anything is removed."],
      ["Maintenance and repairs", "Smaller jobs that keep a home, shop or office in good shape."],
    ],
    settle: [
      "Will your staff or family be inside during the work?",
      "Which floors, ceilings and partitions can stay?",
      "What does the building ask for: deposit, permit, noise hours?",
    ],
    send: "building name, floor plan or photos of each room, and the building’s fit-out rules.",
    ask: [
      ["Do I need a permit for an office fit-out?", "Often, yes. It depends on where the building is. In Dubai Development Authority areas the contractor applies, and needs your Ejari and a no-objection letter from the owner."],
      ["Can we keep working in the office?", "In many cases, yes. We finish one zone before opening the next, and agree quiet hours for your calls."],
      ["Is a small repair too small for you?", "No. Send photos and your location."],
    ],
  },
  {
    slug: "turnkey-construction",
    name: "Turnkey construction",
    problem: "I do not want to manage five contractors.",
    card: "Five trades, one contract, one phone number.",
    image: "stock/apartments-balconies.webp",
    alt: "Apartment building with balconies and shops at street level",
    // cover: the wide opening photo; it fades into `image` as it shrinks
    cover: ["stock/tower-under-construction.webp", "High-rise concrete frame under construction with cranes on top"],
    title: "Turnkey Construction in Dubai | CDB Contracting LLC",
    description:
      "One contract and one contact for your full project in Dubai, handed over ready to use.",
    heading: "Five trades, one contract, one phone number",
    intro: [
      "The tiler is waiting for the plumber. The plumber says the wall is wrong. The painter has come twice for nothing. And everyone is calling you.",
      "With turnkey, they call us. We run the full job under one contract, and you speak to one person from first brief to handover.",
    ],
    icons: ["fa-file-signature", "fa-list-check", "fa-key"],
    what: [
      ["One contract, one contact", "One agreement to read and one person to call."],
      ["All trades in one work order", "Each team knows who comes before it and what must be ready."],
      ["Ready-to-use handover", "We walk through the space with you, close the open items and give you the documents."],
    ],
    settle: [
      "What does “ready to use” mean to you? Are the lights, kitchen, air conditioning and cleaning included?",
      "Which materials do you want to choose yourself, and by what date?",
      "Who on your side can approve a change?",
    ],
    send: "your idea in a few lines, the location, any drawings and the date you want to open or move in.",
    ask: [
      ["Will I lose control if you manage everything?", "No. You choose the materials on your list, get the progress reports and approve every change in writing."],
      ["Is turnkey right for a small job?", "If you need only one trade, a single service is simpler. Turnkey helps when several trades must follow each other."],
    ],
  },
];

// Sample projects. When CDB sends a real project, replace one and set sample: false on that one only.
const projects = [
  {
    slug: "family-villa",
    name: "Family villa, structure to finish",
    sector: "Residential",
    size: "450 m² built area",
    card: "A two-floor family villa, from cleared plot to final finish.",
    needs: "A family has approved drawings and wants to move in before the school year starts.",
    steps: ["Level the plot and check it against the road", "Build the foundation, frame and walls", "Mark kitchen and bathroom points before the walls are closed", "Finish the inside, the façade and the boundary wall"],
    hard: "The move-in date cannot shift. So the family gets a list of finish choices, with a last date for each one.",
    services: ["villa-construction", "civil-external-works"],
    image: "stock/villa-garden.webp",
    alt: "White two-floor villa with a pool and garden",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/villa-terrace.webp", "White villa with a shaded terrace, lawn and pool"],
    gallery: [
      ["stock/villa-courtyard.webp", "Symmetrical white villa behind a pool"],
      ["stock/concrete-frame.webp", "Concrete building frame during construction"],
      ["stock/site-plan-check.jpg", "Three people in hard hats checking a drawing on site"],
      ["stock/finished-kitchen.webp", "Finished open kitchen with a stone counter"],
      ["stock/villa-two-floor.webp", "Two-floor villa with large windows and a pool"],
      ["stock/villa-entrance-path.webp", "Paved path leading to the entrance of a modern villa at dusk"],
    ],
  },
  {
    slug: "villa-driveway-parking",
    name: "Driveway and parking for a villa",
    sector: "External works",
    size: "180 m²",
    card: "Sunken paving taken out, base rebuilt, new 80 mm blocks laid.",
    needs: "The old driveway has sunk in two lines where the cars pass, and rainwater stays at the gate.",
    steps: ["Lift the old blocks and check the base", "Rebuild the base in compacted layers", "Set the slope so water runs away from the gate", "Lay 80 mm blocks and fix the edging"],
    hard: "The family has two cars and nowhere else to park. So the work is split into two halves, and one side stays open.",
    services: ["interlock-paving", "civil-external-works"],
    image: "stock/driveway-gate.webp",
    alt: "Driveway leading to a white boundary wall and gate",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/driveway-pavers.webp", "Block-paved driveway in front of a house with a double garage"],
    gallery: [
      ["stock/driveway-garage.webp", "Wide driveway in front of a modern house with two garage doors"],
      ["stock/paving-laying.jpg", "Worker setting concrete blocks on a gravel base"],
      ["stock/paving-herringbone.jpg", "Grey paving blocks in a herringbone pattern"],
      ["stock/villa-stone-path.webp", "Large stone slabs laid as a path to a house"],
      ["stock/paving-grey-pattern.jpg", "Paved area in mixed grey blocks"],
      ["stock/villa-row.jpg", "Row of modern white houses with paved access"],
    ],
  },
  {
    slug: "office-fit-out",
    name: "Office fit-out in a working tower",
    sector: "Commercial",
    size: "220 m²",
    card: "An empty office turned into desks, two meeting rooms and a pantry.",
    needs: "A company is moving in and needs the space ready before its old rental contract ends.",
    steps: ["Agree working hours, lift use and permits with the building", "Build partitions and two meeting rooms", "Fit the floor and interior finishes", "Do a final walk-through and close open items"],
    hard: "The neighbours work all day. So noisy work is planned for the hours the building allows.",
    services: ["renovation-fit-out"],
    image: "stock/office-partitions.webp",
    alt: "Glazed office partitions along a corridor",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/office-meeting-room.webp", "Glazed meeting room in a modern office"],
    gallery: [
      ["stock/office-open-plan.webp", "Open-plan office with timber finishes and a curved glass room"],
      ["stock/office-glass-room.webp", "Private office behind a glass partition"],
      ["stock/plans-review.webp", "Team going over building drawings at a table"],
      ["stock/office-corridor.webp", "Office corridor with black-framed glass partitions"],
      ["stock/office-towers.webp", "Glass office towers seen from the street"],
      ["stock/floor-plan.jpg", "Floor plan with a pen and ruler"],
    ],
  },
  {
    slug: "warehouse-floor-epoxy",
    name: "Warehouse floor with epoxy",
    sector: "Industrial",
    size: "1,200 m²",
    card: "A dusty, cracked floor repaired and coated, section by section.",
    needs: "Dust from the floor settles on the stock, and forklifts shake when they cross the cracks.",
    steps: ["Check the floor for damp, oil and loose concrete", "Repair the cracks and prepare the surface", "Coat one section at a time", "Mark the forklift lanes"],
    hard: "The warehouse cannot close. So the stock moves in three stages, and each section dries before forklifts return.",
    services: ["concrete-flooring-epoxy"],
    image: "stock/warehouse-hall.webp",
    alt: "Large warehouse with a bright, reflective floor",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/warehouse-floor.webp", "Empty warehouse with a glossy coated floor"],
    gallery: [
      ["stock/warehouse-team.webp", "Team in safety vests on a new warehouse floor"],
      ["stock/warehouse-coating.webp", "Workers on a partly coated warehouse floor"],
      ["stock/concrete-pour.webp", "Worker guiding fresh concrete into place"],
      ["stock/steel-roof-trusses.jpg", "Steel roof trusses in a large hall"],
      ["stock/warehouse-hall.webp", "Large warehouse with a bright, reflective floor"],
      ["stock/steel-workshop.jpg", "Steel-framed workshop with stock along both sides"],
    ],
  },
  {
    slug: "steel-shed-workshop",
    name: "Steel shed for a workshop",
    sector: "Industrial",
    size: "350 m²",
    card: "A covered work area with a concrete slab and steel frame.",
    needs: "A workshop has machines standing outside and needs shade and a flat floor.",
    steps: ["Level the ground and pour the slab", "Fix the steel frame from the engineer’s drawings", "Add the roof and side sheets", "Hand over with the project documents"],
    hard: "Summer sun limits outdoor hours. So the frame work is planned around the midday break.",
    services: ["steel-shuttering", "commercial-industrial-construction"],
    image: "stock/steel-frame-roof.webp",
    alt: "Steel frame of a building with a pitched roof",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/steel-frame-shed.webp", "Long steel-framed shed under construction"],
    gallery: [
      ["stock/steel-workshop.jpg", "Steel-framed workshop with stock along both sides"],
      ["sample-steel-shed.svg", "Drawing of a steel-framed shed on a concrete slab"],
      ["stock/steel-structure-site.webp", "Steel structure going up on site with cranes"],
      ["stock/steel-roof-trusses.jpg", "Steel roof trusses in a large hall"],
      ["stock/concrete-pour.webp", "Worker guiding fresh concrete into place"],
      ["stock/site-plan-check.jpg", "Three people in hard hats checking a drawing on site"],
    ],
  },
  {
    slug: "shop-renovation",
    name: "Shop renovation",
    sector: "Commercial",
    size: "90 m²",
    card: "An old shop given a new front, floor and counter under one contract.",
    needs: "The owner wants a new look but loses income on every closed day.",
    steps: ["Agree the materials before the shop closes", "Remove the old floor and counter", "Build the new front, floor and counter", "Clean up and hand over ready to open"],
    hard: "The closed time must be short. So all materials are on site before the first day of work.",
    services: ["renovation-fit-out", "turnkey-construction"],
    image: "stock/shop-counter.webp",
    alt: "Shop counter clad in textured tiles",
    // cover: fills the screen, so use a photo at least 1900 px wide
    cover: ["stock/shop-green-tiles.webp", "Shop front counter with green tiles and round lights"],
    gallery: [
      ["stock/shop-pendants.webp", "Shop interior with a glass counter and pendant lights"],
      ["stock/shop-display.webp", "Shop with a timber counter and lit display shelves"],
      ["stock/plans-stack.webp", "Stack of printed building drawings"],
      ["stock/street-level-units.webp", "Modern building with commercial units at street level"],
      ["stock/shop-timber.webp", "Narrow shop with timber counters and ceiling light strips"],
      ["stock/floor-plan.jpg", "Floor plan with a pen and ruler"],
    ],
  },
];

const faq = [
  ["Why is your price different from the other quote?", "First check that both quotes cover the same work. Look for what is missing: waste removal, site clearing, permit fees, final cleaning. A lower total often means a shorter list."],
  ["I have only an idea, no drawings. Is it too early to call?", "No. Tell us the plot, what you want to build and your target date. We will tell you what is needed before anyone can give you a real price."],
  ["Can I hire you for one job only?", "Yes. Many of our services stand alone: a driveway, a floor, a rebar package, one office."],
  ["Who gets the permit?", "For most plots, Dubai Municipality issues the building permit, and a registered consultant or contractor applies for it. Some areas come under the Dubai Development Authority or Trakhees. We agree who applies for what before work starts."],
  ["When do I pay?", "In stages. Each payment is tied to a stage that is written down before work starts."],
  ["What if you find something unexpected on site?", "We stop that part, show you, and explain what it does to the price and time. It goes ahead only after you agree in writing."],
  ["What if I change my mind halfway?", "It happens. Tell us early, because a change on paper is cheaper than a change in concrete. We price it, you approve it, then we do it."],
  ["How will I know what is happening on site?", "We agree the progress reports and inspection points at the start. In between, you have one person to call."],
  ["What should I check at handover?", "Open every door and tap, switch on every light, and look at the floors in daylight. Write down anything you do not like. We close those items before we finish."],
];

const why = [
  ["fa-file-signature", "We write down what is NOT included", "Most quotes list what you get. Ours also lists what you do not get, because that is where arguments start."],
  ["fa-coins", "No “by the way” costs", "If something on site changes the price, work on that part waits until you have agreed in writing."],
  ["fa-layer-group", "The next trade is already in the plan", "The tiler should not find out about the plumber on the day. We plan structure, services and finishes in one work order."],
  ["fa-door-open", "You can knock on our door", "Office 1701, Clover Bay Tower, Business Bay. Bring your drawings."],
];

// Our team, on the About page. For each person, set name and photo. Save the photo in images/team/
// (portrait, about 800 x 1000 pixels) and write photo: "team/file-name.jpg".
// A card without a name shows "To be announced". The roles are suggestions: change, add or remove cards.
const team = [
  { name: "", role: "Managing Director", photo: "" },
  { name: "", role: "Project Management", photo: "" },
  { name: "", role: "Site Supervision", photo: "" },
  { name: "", role: "Estimation and Pricing", photo: "" },
  { name: "", role: "Client Support", photo: "" },
];

const steps = [
  ["Share your brief", "Location, drawings, dates", "A list of what is missing"],
  ["Agree the scope", "Site access, finish choices", "Written scope and payments"],
  ["Set checkpoints", "One person to approve changes", "Inspections and progress reports"],
  ["Hand over", "One final walk-through", "Finished job and documents"],
];

const insights = [
  {
    slug: "villa-construction-brief",
    tag: "Villa",
    title: "What to put in a villa construction brief",
    card: "Six things to write down before you ask any contractor for a price.",
    seo: "Villa Construction Brief: What to Include | CDB",
    crumb: "Villa brief",
    image: "stock/villa-courtyard.webp",
    alt: "Symmetrical white villa behind a pool",
    small: "stock/plans-stack.webp",
    side: "stock/villa-entrance-path.webp",
    intro: "A brief is a short note that tells the contractor what you want. A good one gets you a real price. A weak one gets you a guess, and the gap comes back later as extra cost. One page is enough.",
    heading: "Write down these six things",
    points: [
      ["The plot.", "Location, size, and photos from every side."],
      ["The drawings.", "Mark each one as approved or still changing."],
      ["Where the work stops.", "Structure only, or a finished home? Say if the boundary wall, driveway and pool are included."],
      ["The finishes.", "Who buys the tiles, doors, kitchen and bathroom fittings?"],
      ["The dates.", "Your start date and move-in date. In summer, outdoor work in direct sun stops from 12:30 pm to 3:00 pm, from 15 June to 15 September."],
      ["The people.", "Your consultant, and the one person who can approve changes."],
    ],
    closing: "The third point is the one most owners forget. If you write only one line today, write that one.",
  },
  {
    slug: "office-fit-out-questions",
    tag: "Fit-out",
    title: "Office fit-out: ask the building these five questions first",
    card: "The answers decide your permit, your working hours and your first day on site.",
    seo: "Office Fit-Out in Dubai: 5 Questions to Ask | CDB",
    crumb: "Fit-out questions",
    image: "stock/office-glass-room.webp",
    alt: "Private office behind a glass partition",
    small: "stock/office-open-plan.webp",
    side: "stock/office-towers.webp",
    intro: "Many fit-outs lose time before any work starts. Security has no permit on file, or the glass does not fit in the lift. A short talk with the building manager prevents most of this.",
    heading: "Ask these five questions",
    points: [
      ["Which authority covers this building?", "It may be Dubai Municipality, the Dubai Development Authority or Trakhees."],
      ["What papers do you need?", "In Dubai Development Authority areas, the contractor applies for the permit. The papers include your Ejari and a no-objection letter from the owner."],
      ["When can we do noisy work?", "Get the hours in writing."],
      ["Which lift can we use, and how big is it?", "Measure it before you order glass or long panels."],
      ["Where can we unload and store materials?", "Ask if a deposit is needed too."],
    ],
    closing: "Send the answers to your contractor before you ask for a price. They change the plan, so they can change the cost.",
  },
  {
    slug: "compare-construction-quotes",
    tag: "Planning",
    title: "Why two construction quotes are never the same",
    card: "The lower total often covers less work. Here is how to check.",
    seo: "How to Compare Construction Quotes in Dubai | CDB",
    crumb: "Comparing quotes",
    image: "stock/plans-review.webp",
    alt: "Team going over building drawings at a table",
    small: "stock/floor-plan.jpg",
    side: "stock/concrete-frame.webp",
    intro: "You send the same drawings to three contractors and get three very different prices. Before you pick the lowest one, check if all three are pricing the same job.",
    heading: "Check these five lines",
    points: [
      ["What is not included?", "Look for site clearing, waste removal, permit fees and final cleaning."],
      ["Which material was priced?", "Ask for the brand, grade or thickness."],
      ["Which amounts are only estimates?", "Ask what happens if the real cost is higher."],
      ["When do you pay?", "Each payment should follow a finished stage of work."],
      ["How is a change approved?", "It should be in writing, with the price, before the work is done."],
    ],
    closing: "Put the answers side by side on one page. The cheapest quote may still win, but now you know why it is cheaper.",
  },
];

const privacy = [
  "When you contact us, we collect your name, phone number, email, site location, project details and any files you send. We use them to reply to you, prepare a price, plan a site visit and carry out agreed work. We do not sell your details.",
  "Our team can see your details. If your project needs it, we may share the needed parts with a consultant, supplier or authority. Companies that run our website and email may also process them for us.",
  "We keep your details as long as needed for your enquiry or project, and for any time the law asks us to. To see, correct or delete them, email info@cdbcontracting.ae.",
];

module.exports = { services, projects, faq, why, team, steps, insights, privacy };
