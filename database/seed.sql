-- PureCharge seed content (safe to re-run: only fills empty tables).

insert into settings (key, value) values
  ('brand_name', 'PureCharge Climate Systems'),
  ('logo_url', '/images/purecharge-logo.png'),
  ('phone_primary', '+263 783 081 068'),
  ('phone_secondary', '+263 718 242 482'),
  ('whatsapp_number', '263783081068'),
  ('service_area', 'Borrowdale, Glen Lorne, Avondale, Highlands, Eastlea, Mount Pleasant, Westgate, Greendale, Newlands and greater Harare.'),
  ('service_area_short', 'Greater Harare'),
  ('hours_note', 'Available 6 days a week · Rapid local dispatch'),
  ('footer_tagline', 'Harare''s climate specialists. Supply, installation, repairs, and ongoing care for cooler homes and workplaces.'),
  ('footer_heading', 'Need a cooler room?'),
  ('footer_text', 'Tell us what you need and we''ll help you choose the right next step.'),
  ('installation_price', '90'),
  ('installation_note', 'Across Harare. Includes bracket, 3m copper piping, trunking, and full commissioning.'),
  ('popular_capacity', '12,000 BTU'),
  ('home_hero_eyebrow', 'ZIMBABWE''S CLIMATE SPECIALISTS'),
  ('home_hero_title', E'Breathe easy,\nlive cool in Harare.'),
  ('home_hero_text', 'Premium air conditioning supply, precision installation, and ongoing care for homes and workplaces.'),
  ('home_proof_brand', 'Brand retailer'),
  ('home_proof_installation', '$90 flat-rate installation'),
  ('home_proof_response', 'Rapid response'),
  ('home_highlights_eyebrow', 'Comfort, without the guesswork'),
  ('home_highlights_title', 'Everything your space needs to feel just right.'),
  ('home_highlights_text', 'From choosing the right unit to the final performance check, our Harare team takes care of the details.'),
  ('home_highlight_1_title', 'Supply & installation'),
  ('home_highlight_1_text', 'Measured, fitted, and commissioned.'),
  ('home_highlight_2_title', 'Clear, upfront prices'),
  ('home_highlight_2_text', 'Inverter units from $460.'),
  ('home_highlight_3_title', 'Support close to home'),
  ('home_highlight_3_text', 'Local coverage across Greater Harare.'),
  ('home_services_eyebrow', 'Our capabilities'),
  ('home_services_title', 'Expert climate services'),
  ('services_intro_note', 'One team for supply, careful installation, quick repairs, and ongoing maintenance.'),
  ('gallery_caption', 'Every space is different. We''ll recommend the right fit after learning about yours.'),
  ('rating_note', 'Local customers, real work'),
  ('reviews_eyebrow', 'Your experience matters'),
  ('reviews_title', 'Real feedback from our customers'),
  ('reviews_text', 'Read what Harare customers say about our products and services, or share your own experience for our team to review.'),
  ('reviews_form_title', 'Share your experience'),
  ('reviews_form_text', 'Tell us about the product or service you received. We check every review before publishing it.'),
  ('reviews_empty_text', 'No customer reviews have been published yet. Yours could be the first.'),
  ('install_eyebrow', 'Professional fitment'),
  ('pricing_disclaimer', 'Final sizing and installation details are confirmed with our team before you proceed. TCL and Hisense prices quoted on request.')
on conflict (key) do nothing;

insert into page_headers (path, eyebrow, title, text) values
  ('/services', 'Our capabilities', 'Climate care that''s done properly.', 'From first measurement to maintenance, every step is planned for the realities of Harare''s climate.'),
  ('/brands', 'Trusted inverter brands', 'Reliable cooling, from brands we trust.', 'We help you compare inverter systems for quiet comfort, efficient operation, and the way your home or business runs.'),
  ('/pricing', 'Equipment & installation', 'Know the price before you choose.', 'Clear Electro Master inverter pricing. TCL and Hisense quotations are available on request.'),
  ('/why-us', 'Uncompromising quality', 'Good cooling starts with good decisions.', 'Careful equipment selection and considered installation make all the difference, year after year.'),
  ('/gallery', 'Our recent work', 'The little details make a difference.', 'A look at installations and service work across homes and workplaces in Harare.'),
  ('/contact', 'Fast response · Greater Harare', 'Let''s talk about your space.', 'Request a quotation, ask about a product, or get in touch with our local team.')
on conflict (path) do nothing;

insert into services (number, label, title, description, detail, image_url, icon, sort_order)
select * from (values
  ('01', 'Fitment', 'AC supply & installation',
   'Precision sizing and split-system fitting with neat trunking, sealed penetrations, vacuum testing, and electrical safety checks.',
   'Standard installation is $90 per unit.', '/images/purecharge-service-residential.jpg', 'wind', 1),
  ('02', 'Repairs', 'AC diagnostics & repairs',
   'Fast troubleshooting for refrigerant leaks, electrical faults, weak airflow, and noisy compressors.',
   'Same-day emergency callouts available.', '/images/purecharge-service-commercial.jpg', 'wrench', 2),
  ('03', 'Longevity', 'Preventative maintenance',
   'Deep coil cleaning, pressure checks, filter care, and performance testing to help your system run efficiently.',
   'Scheduled plans for homes and businesses.', '/images/purecharge-service-maintenance.jpg', 'gauge', 3)
) as v(number, label, title, description, detail, image_url, icon, sort_order)
where not exists (select 1 from services);

insert into brands (name, label, description, badge, icon_text, sort_order)
select * from (values
  ('Electro Master', 'High demand',
   'High efficiency, whisper-quiet operation, and dependable value for Harare homes and workplaces.',
   'Full Inverter Tech', 'EM', 1),
  ('TCL', 'Smart cooling',
   'Smart climate control with rapid turbo cooling and intelligent, generator-friendly cycling.',
   'WiFi App Enabled', 'TCL', 2),
  ('Hisense', 'Heavy duty',
   'Durable engineering with intelligent eco sensing and robust compressor performance.',
   'Gold Fin Radiator', 'H', 3)
) as v(name, label, description, badge, icon_text, sort_order)
where not exists (select 1 from brands);

insert into equipment (capacity, price, room, features, popular, sort_order)
select * from (values
  ('9,000 BTU', 460, 'Small bedrooms, nurseries, or private studies up to 18m².',
   array['Eco Inverter Saver', 'Sleep Mode Quiet'], false, 1),
  ('12,000 BTU', 480, 'Master bedrooms, living rooms, and suites up to 25m².',
   array['Fast Cooling Boost', 'Solar Friendly Inverter'], true, 2),
  ('18,000 BTU', 680, 'Open-plan living areas and offices up to 38m².',
   array['High Airflow Throw', 'Heavy Duty Compressor'], false, 3),
  ('24,000 BTU', 790, 'Larger shops, boardrooms, and open spaces up to 55m².',
   array['Maximum Thermal Pull', 'Commercial Durability'], false, 4)
) as v(capacity, price, room, features, popular, sort_order)
where not exists (select 1 from equipment);

insert into gallery (location, unit, image_url, alt, sort_order)
select * from (values
  ('Borrowdale Residence', 'Electro Master · 12,000 BTU Inverter',
   '/images/purecharge-gallery-residence.jpg', 'A finished air conditioner installation at a Harare home', 1),
  ('Avondale Corporate Suites', 'Commercial system · condenser installation',
   '/images/purecharge-gallery-office.jpg', 'Outdoor climate system installation at a commercial property', 2),
  ('Mount Pleasant Home', 'Commissioning · performance checks',
   '/images/purecharge-service-commercial.jpg', 'A technician inspecting a residential air conditioning unit', 3)
) as v(location, unit, image_url, alt, sort_order)
where not exists (select 1 from gallery);

insert into testimonials (quote, initials, name, area, sort_order)
select * from (values
  ('Exceptional installation in Borrowdale. Neat pipework and the 12,000 BTU Electro Master is ice cold.',
   'HB', 'Homeowner', 'Borrowdale, Harare', 1),
  ('PureCharge outfitted our Avondale offices. Prompt quotation, fair pricing, and excellent service.',
   'CA', 'Commercial client', 'Avondale, Harare', 2),
  ('Same-day repair on our lounge split unit. Polite technicians who cleaned up thoroughly.',
   'RM', 'Resident', 'Mount Pleasant, Harare', 3)
) as v(quote, initials, name, area, sort_order)
where not exists (select 1 from testimonials);

insert into trust_reasons (title, description, icon, sort_order)
select * from (values
  ('Professional sizing',
   'Capacity recommendations consider sun exposure, glazing, ceiling height, and how the room is used.',
   'thermometer-sun', 1),
  ('Certified installation',
   'Careful pipe routing, secure outdoor brackets, and tidy, considered workmanship.',
   'shield-check', 2),
  ('Harare-wide coverage',
   'Service van dispatch across Borrowdale, Avondale, Mount Pleasant, and surrounding suburbs.',
   'map-pin', 3),
  ('Ongoing support',
   'Genuine warranty support, seasonal maintenance, and a team ready to help.',
   'headset', 4)
) as v(title, description, icon, sort_order)
where not exists (select 1 from trust_reasons);
