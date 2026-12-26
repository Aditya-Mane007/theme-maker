import { memo, useRef, useState } from 'react';
import { Avatar, B, Badge, Bubble, Calendar, File, Fold, Icon, IconB, Menu, OneOf, Panel, Search, SearchMenu, SearchOrders, Orders, Set, Tick, Toggle, Track, cross, heart, left, more, plus, right, stay, trash } from './Kit';

const breads = ['Rye loaf', 'Sourdough', 'Cinnamon roll', 'Baguette'];

const DatePicker = () => {
  const [day, setDay] = useState(12), [open, setOpen] = useState(false);
  return <details className="pick" open={open} onToggle={e => setOpen(e.currentTarget.open)}><summary>December {day}, 2026</summary><Calendar onPick={d => { setDay(d); setOpen(false); }} /></details>;
};
const Carousel = () => {
  const box = useRef(null), go = n => box.current.scrollBy({ left: n * box.current.clientWidth });
  return <>
    <div className="slides" ref={box} tabIndex={0} role="group" aria-label="Slides"><div className="main">Loaves</div><div className="e0">Rolls</div><div className="e1">Cakes</div></div>
    <Set c="end"><IconB d={left} label="Previous" onClick={() => go(-1)} /><IconB d={right} label="Next" onClick={() => go(1)} /></Set>
  </>;
};
const Messages = () => {
  const box = useRef(null);
  return <>
    <div className="log" ref={box} tabIndex={0} role="group" aria-label="Chat history">{['Hi!', 'Do you have rye?', 'Yes, two left.', 'Please hold one.', 'Done, see you at 9.'].map((t, i) => <Bubble key={t} me={i % 2 === 0}>{t}</Bubble>)}</div>
    <B onClick={() => { box.current.scrollTop = box.current.scrollHeight; }}>Jump to latest ↓</B>
  </>;
};

// Every shadcn/ui component: [group, [[name, sample], ...]].
const groups = [
  ['Buttons and actions', [
    ['Button', <Set><B c="main">Order now</B><B c="sec">Secondary</B><B>Outline</B><B c="ghost">Ghost</B><B c="del">Delete</B><B c="link">Link</B><B disabled>Sold out</B></Set>],
    ['Icon Button', <Set><IconB d={plus} label="Add" c="main" /><IconB d={heart} label="Save" c="sec" /><IconB d={more} label="More" /><IconB d={cross} label="Close" c="ghost" /><IconB d={trash} label="Delete" c="del" /><B c="main"><Icon d={plus} /> Add bread</B></Set>],
    ['Button Group', <div className="join"><B>Copy</B><B>Share</B><IconB d={more} label="More" /></div>],
    ['Toggle', <Set><Toggle on>Bold</Toggle><Toggle on={false}>Italic</Toggle></Set>],
    ['Toggle Group', <OneOf items={['Left', 'Center', 'Right']} />],
    ['Badge', <Set><Badge c="main">Brand</Badge>{['New', 'Vegan', 'Sale', 'Local', 'Organic', 'Popular'].map((t, i) => <Badge key={t} c={'e' + i}>{t}</Badge>)}<Badge c="del">Late</Badge></Set>],
    ['Kbd', <Set><kbd>Ctrl</kbd> + <kbd>K</kbd></Set>],
  ]],
  ['Forms', [
    ['Label', <label>Your name<input autoComplete="off" /></label>],
    ['Input', <input aria-label="Email" type="email" placeholder="name@example.com" autoComplete="off" />],
    ['Input Group', <div className="join"><span>https://</span><input aria-label="Website" placeholder="example.com" autoComplete="off" /></div>],
    ['Input OTP', <div className="join">{[4, 2, 7, '', '', ''].map((v, i) => <input key={i} aria-label={'Digit ' + (i + 1)} maxLength={1} inputMode="numeric" autoComplete="off" defaultValue={v} />)}</div>],
    ['Textarea', <textarea aria-label="Note" rows={3} placeholder="Leave a note for the baker" />],
    ['Field', <><label>Phone<input type="tel" placeholder="555 0100" autoComplete="off" /></label><small>We only call about your order.</small></>],
    ['Form', <><label>Email<input type="email" defaultValue="sam@" className="bad" autoComplete="off" /></label><small className="err">Enter a full email address.</small><B c="main">Save</B></>],
    ['Checkbox', <><Tick type="checkbox" defaultChecked>Send me offers</Tick><Tick type="checkbox">Gift wrap</Tick></>],
    ['Radio Group', <><Tick type="radio" name="g-way" defaultChecked>Pickup</Tick><Tick type="radio" name="g-way">Delivery</Tick></>],
    ['Switch', <><Tick type="checkbox" role="switch" defaultChecked>Weekly reminder</Tick><Tick type="checkbox" role="switch">Text messages</Tick></>],
    ['Slider', <input type="range" aria-label="Quantity" defaultValue={60} />],
    ['Select', <><B>Sourdough ▾</B><Menu items={['Rye loaf', [<>Sourdough <span>✓</span></>, 'on'], 'Baguette']} /></>],
    ['Native Select', <select aria-label="Bread"><option>Rye loaf</option><option>Sourdough</option><option>Baguette</option></select>],
    ['Combobox', <SearchMenu label="Search breads" items={breads} />],
    ['Calendar', <><b>December 2026</b><Calendar /></>],
    ['Date Picker', <DatePicker />],
  ]],
  ['Dialogs and popups', [
    ['Dialog', <div className="shade"><Panel c="pop"><h5>Place this order?</h5><p>Two loaves, ready tomorrow at 9 am.</p><Set c="end"><B>Cancel</B><B c="main">Place order</B></Set></Panel></div>],
    ['Alert Dialog', <div className="shade"><Panel c="pop"><h5>Delete this order?</h5><p>This can’t be undone.</p><Set c="end"><B>Keep</B><B c="del">Delete</B></Set></Panel></div>],
    ['Sheet', <div className="shade right"><Panel><h5>Your cart</h5><p>2 items, $10</p><B c="main">Check out</B></Panel></div>],
    ['Drawer', <div className="shade low"><Panel><div className="grip" /><h5>Pickup time</h5><Set><B c="main">9 am</B><B>Noon</B><B>3 pm</B></Set></Panel></div>],
    ['Popover', <><B>Edit size</B><Panel c="pop"><label>Slices<input type="number" defaultValue={12} /></label></Panel></>],
    ['Hover Card', <><a href="#">@samplebakery</a><Panel c="pop"><Set><Avatar>SB</Avatar><div><b>Sample Bakery</b><br /><small>Bread baked daily</small></div></Set></Panel></>],
    ['Tooltip', <><span className="tip">Add to cart</span><B>Hover target</B></>],
    ['Dropdown Menu', <><B>Account ▾</B><Menu items={['Profile', 'Orders', '-', 'Log out']} /></>],
    ['Context Menu', <Menu items={['Back', 'Reload', '-', [<>Save as <small>Ctrl+S</small></>]]} />],
    ['Command', <Panel c="pop"><SearchMenu label="Search commands" items={['New order', 'Find a shop', 'Open settings']} c="" /></Panel>],
  ]],
  ['Navigation', [
    ['Tabs', <OneOf items={['Bread', 'Cakes', 'Drinks']} c="set tabs" />],
    ['Breadcrumb', <Set><a href="#">Home</a> › <a href="#">Bread</a> › <span>Rye loaf</span></Set>],
    ['Pagination', <OneOf items={['1', '2', '3', '›']} c="set" />],
    ['Navigation Menu', <><Set><B c="sec">Shop ▾</B><B c="ghost">About</B></Set><Menu items={['Bread', 'Cakes', 'Gift cards']} /></>],
    ['Menubar', <><Panel c="menu"><Set><B c="sec">File</B><B c="ghost">Edit</B><B c="ghost">View</B></Set></Panel><Menu items={[[<>New <small>Ctrl+N</small></>], [<>Print <small>Ctrl+P</small></>]]} /></>],
    ['Sidebar', <div className="side"><OneOf items={['Orders', 'Menu', 'Staff']} c="menu panel" /><p>12 orders today</p></div>],
  ]],
  ['Content and data', [
    ['Card', <Panel><h5>Rye loaf</h5><p>Dark, dense and baked at 5 am.</p><Set c="between"><b>$6</b><B c="main">Add</B></Set></Panel>],
    ['Item', <Panel><Set c="between"><div className="grow"><b>Saved address</b><br /><small>12 Sample Street</small></div><B>Edit</B></Set></Panel>],
    ['Avatar', <Set><Avatar>AK</Avatar><Avatar c="e0">BL</Avatar><Avatar c="e1">CM</Avatar><Avatar c="e2">DN</Avatar></Set>],
    ['Table', <Orders />],
    ['Data Table', <SearchOrders label="Filter orders" boxes />],
    ['Chart', [['Bread', 90, 'main'], ['Rolls', 70, 'e0'], ['Cakes', 50, 'e1'], ['Pies', 35, 'e2']].map(([n, v, c]) => <div key={n} className="bar"><span>{n}</span><i className={c} style={{ width: v + '%' }} /><b>{v}</b></div>)],
    ['Carousel', <Carousel />],
    ['Accordion', <><Fold title="Do you deliver?" open>Yes, within 5 miles.</Fold><Fold title="Is it vegan?">Most loaves are.</Fold></>],
    ['Collapsible', <Fold title="Show ingredients" open>Rye flour, water, salt.</Fold>],
    ['Typography', <><h5>Baked every morning</h5><p>We start at 5 am. <a href="#">See today’s menu</a> or <a href="#">find a shop</a>.</p></>],
    ['Code Block', <pre tabIndex={0}><code>{'const loaf = bake("rye");\nserve(loaf);'}</code></pre>],
    ['Aspect Ratio', <div className="ratio e0">16 : 9</div>],
  ]],
  ['Status and feedback', [
    ['Alert', <><Panel><b>Holiday hours</b><p>We close at 2 pm on Friday.</p></Panel><Panel c="bad"><b className="err">Payment failed</b><p>Try another card.</p></Panel></>],
    ['Toast', <Panel c="pop"><Set c="between"><div><b>Order placed</b><br /><small>Ready tomorrow at 9 am</small></div><B>Undo</B></Set></Panel>],
    ['Sonner', <Panel c="pop"><div><b>✓ Saved to favorites</b></div></Panel>],
    ['Progress', <><Track label="Order progress" n={65} /><small>65% baked</small></>],
    ['Spinner', <Set><span className="spin" role="img" aria-label="Loading" /> Loading</Set>],
    ['Skeleton', <><div className="sk" style={{ width: '60%' }} /><div className="sk" /><div className="sk" style={{ width: '80%' }} /></>],
    ['Empty', <div style={{ textAlign: 'center', display: 'grid', gap: 8, justifyItems: 'center' }}><h5>No orders yet</h5><p>Your first order will show here.</p><B c="main">Start an order</B></div>],
  ]],
  ['Chat', [
    ['Bubble', <><Bubble me>Is the rye ready?</Bubble><Bubble>Yes, fresh at 9.</Bubble></>],
    ['Message', <div className="set" style={{ flexWrap: 'nowrap' }}><Avatar c="e0">SB</Avatar><div className="grow"><Bubble>Your order is ready.</Bubble><small>9:02 am</small></div></div>],
    ['Message Scroller', <Messages />],
    ['Marker', <><div className="mark">✓ Checked 4 shops</div><div className="mark"><hr />Today<hr /></div></>],
    ['Attachment', <File name="menu.pdf">PDF · 240 KB</File>],
    ['Trace', <><Fold title="Looked up opening hours" open>Read 2 pages, found: 7 am to 6 pm.</Fold><div className="mark">✓ Wrote the answer</div></>],
    ['Questionnaire', <Panel><small>Question 1 of 3</small><b>What are you baking for?</b><Tick type="radio" name="g-q" defaultChecked>A party</Tick><Tick type="radio" name="g-q">Just me</Tick><Set c="end"><B c="ghost">Skip</B><B c="main">Next</B></Set></Panel>],
  ]],
  ['Layout', [
    ['Separator', <><span>Bread</span><hr /><span>Cakes</span></>],
    ['Scroll Area', <div className="panel log" tabIndex={0} role="group" aria-label="Bread list">{[...breads, 'Focaccia', 'Brioche', 'Pita', 'Naan'].map(t => <span key={t}>{t}</span>)}</div>],
    ['Resizable', <div className="size"><div>Drag my corner</div><div>Preview</div></div>],
    ['Direction', <div dir="rtl" lang="ar"><Panel><h5>مرحبا بك</h5><B c="main">تسجيل الدخول</B></Panel></div>],
  ]],
];
const slug = s => 'g-' + s.toLowerCase().replace(/ /g, '-');

export default memo(function Gallery() {
  return <>
    <nav className="jump" id="jump" aria-label="Component groups">{groups.map(([g]) => <a key={g} href={'#' + slug(g)}>{g}</a>)}</nav>
    <div id="gallery" onClick={stay}>
      {groups.map(([g, list]) => <section key={g}>
        <h3 className="group" id={slug(g)}>{g}</h3>
        <div className="ui">{list.map(([name, sample]) => <div key={name} className="tile"><h4>{name}</h4><div>{sample}</div></div>)}</div>
      </section>)}
    </div>
  </>;
});
