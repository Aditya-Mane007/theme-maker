import { memo, useState } from 'react';
import { Avatar, B, Badge, Bubble, Calendar, Fold, Head, Icon, IconB, Months, OneOf, Panel, SearchOrders, Set, Tick, Track, chat, plus, stay } from './Kit';

const Line = ({ label, children }) => <Set c="between"><span>{label}</span><b>{children}</b></Set>;
const Row = ({ icon, title, text, children }) => <Set c="between">{icon}<div className="grow"><b>{title}</b><br /><small>{text}</small></div>{children}</Set>;
const Goal = ({ title, now, of, n }) => <div className="soft"><small>{title}</small><div className="big">{now}</div><Track label={title} n={n} /><Line label={n + '% there'}>{of}</Line></div>;
const Switch = ({ title, text, on }) => <label className="set between"><span className="grow">{title}<br /><small>{text}</small></span><input type="checkbox" role="switch" defaultChecked={on} /></label>;
const Smallest = () => {
  const [v, setV] = useState(25);
  return <div><div className="set between"><label htmlFor="b-min">Smallest order</label><output className="big" htmlFor="b-min">${v}</output></div><input type="range" id="b-min" min={5} max={100} value={v} onChange={e => setV(e.target.value)} /></div>;
};

// Components combined the way an app uses them.
const cards = [
  <><Head title="Loaves sold">Last 6 months</Head><Months values={[48, 66, 54, 80, 62, 100]} /><div className="two"><div className="soft"><small>Best day</small><b>Saturday</b></div><div className="soft"><small>Top seller</small><b>Rye loaf</b></div></div><B c="main">View full report</B></>,
  <div className="mid soft"><span className="media">+</span><h3>Add a product</h3><p style={{ color: 'inherit' }}>Upload a photo to put it on the menu.</p><B>Choose a photo</B></div>,
  <><Head title="Order days">Pick a day to see its orders.</Head><Calendar /></>,
  <><Head title="Sam Baker">Usually replies in 5 minutes</Head><Bubble me>Is the rye ready?</Bubble><Bubble>Yes, fresh at 9.</Bubble><Bubble me>Please hold two.</Bubble><div className="join"><input aria-label="Message" placeholder="Write a message" autoComplete="off" /><B c="main">Send</B></div></>,
  <><Head title="Delivery settings">Applies to every new order.</Head><label>Area<select><option>Within 5 miles</option><option>Within 10 miles</option></select></label><Smallest /><label>Note to drivers<textarea rows={3} placeholder="Ring the side bell" /></label><B c="main">Save settings</B></>,
  <><div><p>Ready to pay out</p><div className="big">$1,284.50</div></div><Set><Badge c="e0">On schedule</Badge><Badge c="e1">Weekly</Badge></Set><div className="soft"><Line label="Sales">$1,340.00</Line><Line label="Card fees">−$55.50</Line><hr /><Line label="Total">$1,284.50</Line></div></>,
  <><Head title="Notifications" /><Switch title="New orders" text="Sent as they arrive" on /><hr /><Switch title="Weekly summary" text="Every Monday morning" on /><hr /><Switch title="Offers" text="Tips and discounts" /><Set c="end"><B>Reset</B><B c="main">Save</B></Set></>,
  <><Set><span className="spin" role="img" aria-label="Loading" /><div className="grow"><h3>Updating your menu</h3><p>This takes a few seconds.</p></div></Set><div className="sk" /><div className="sk" style={{ width: '70%' }} /></>,
  <><Head title="Goals for the year" /><Goal title="New ovens" now="$7,800" of="$12,000" n={65} /><Goal title="Second shop" now="$27,200" of="$85,000" n={32} /><B><Icon d={plus} /> Add a goal</B></>,
  <><Head title="Recent orders" /><SearchOrders label="Search orders" /><OneOf items={['1', '2', '3', '›']} c="set" /></>,
  <><Head title="Place an order" /><label htmlFor="b-amt">Gift card amount</label><div className="join"><span>$</span><input id="b-amt" inputMode="decimal" defaultValue="50" autoComplete="off" /></div><Tick type="radio" name="b-way" defaultChecked>Email it</Tick><Tick type="radio" name="b-way">Pick it up in the shop</Tick><B c="main">Review order</B></>,
  <><OneOf items={['General', 'Orders', 'Billing']} c="set tabs" /><Fold title="Do you deliver?" open>Yes, within 5 miles. Orders placed before noon arrive the same day.</Fold><Fold title="Can I change an order?">Yes, until it goes in the oven.</Fold><Fold title="Is it vegan?">Most loaves are.</Fold><a href="#">Contact support</a></>,
  <div className="side"><OneOf items={['Orders', 'Menu', 'Staff', 'Reports', 'Settings']} c="menu panel" /><div style={{ padding: 14 }}><small>Today</small><div className="big">12</div><small>orders, 3 still baking</small></div></div>,
  <><Head title="Team" />{[['AK', 'Alex', 'Head baker', ''], ['BL', 'Blair', 'Front desk', 'e0'], ['CM', 'Casey', 'Deliveries', 'e1']].flatMap(([i, n, d, c], k) => [k > 0 && <hr key={i + '-line'} />, <Row key={i} icon={<Avatar c={c}>{i}</Avatar>} title={n} text={d}><IconB d={chat} label={'Message ' + n} /></Row>])}</>,
  <div className="shade"><Panel c="pop"><h3>Close the shop early?</h3><p>Customers can’t order after 2 pm today.</p><Set c="end"><B>Cancel</B><B c="main">Close early</B></Set></Panel></div>,
  <Row title="Delete this shop" text="Removes its menu and orders"><B c="del">Delete</B></Row>,
];

export default memo(function Board() {
  return <div className="ui" id="board" onClick={stay}>{cards.map((card, i) => <div key={i} className="tile"><div>{card}</div></div>)}</div>;
});
