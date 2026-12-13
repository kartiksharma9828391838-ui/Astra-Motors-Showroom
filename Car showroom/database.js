const DEFAULT_INTERIORS = [
  "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80"
];

const IMAGE_LIBRARY = [
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1605559424843-9e4c17936459?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1606220838315-056192d5e927?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1800&q=80",
  "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1800&q=80"
];

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatPriceLabel(value) {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  return `₹${Math.round(value / 1000)}k`;
}

function buildMileageLabel(value, fuel) {
  if (fuel === "Electric") return `${value} km range`;
  return `${Number(value).toFixed(value % 1 === 0 ? 0 : 1)} km/l`;
}

function buildCarSeed(seed, index) {
  const fuel = seed.fuel || "Petrol";
  const mileageValue = Number(seed.mileageValue || 10);
  const images = seed.images || [
    IMAGE_LIBRARY[index % IMAGE_LIBRARY.length],
    IMAGE_LIBRARY[(index + 3) % IMAGE_LIBRARY.length],
    IMAGE_LIBRARY[(index + 7) % IMAGE_LIBRARY.length]
  ];

  return {
    id: seed.id || slugify(`${seed.brand}-${seed.name}`),
    name: seed.name,
    priceLabel: seed.priceLabel || formatPriceLabel(seed.price || 0),
    price: Number(seed.price || 0),
    horsepower: Number(seed.horsepower || 0),
    topSpeed: Number(seed.topSpeed || 0),
    fuel,
    mileageValue,
    mileageLabel: seed.mileageLabel || buildMileageLabel(mileageValue, fuel),
    engine: seed.engine || "Performance tuned",
    torque: seed.torque || "500 Nm",
    transmission: seed.transmission || "Automatic",
    acceleration: seed.acceleration || "0-100 km/h in 4.0 sec",
    bodyType: seed.bodyType || "Luxury",
    category: seed.category || "Performance",
    images,
    interiors: DEFAULT_INTERIORS,
    features: seed.features || ["Premium cabin", "Adaptive drive", "Driver assistance"],
    video: seed.video || "https://cdn.pixabay.com/video/2021/09/13/88481-606110665_large.mp4"
  };
}

const PRODUCT_SEEDS = [
  { brand: "BMW", name: "M4 Competition", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 12000000, horsepower: 503, topSpeed: 290, mileageValue: 10.2, engine: "3.0L Twin-turbo inline-6", torque: "650 Nm", transmission: "8-speed M Steptronic", acceleration: "0-100 km/h in 3.8 sec", features: ["M carbon bucket cockpit", "Adaptive M suspension", "Laser light signature", "Track telemetry mode"] },
  { brand: "Ford", name: "Mustang GT", fuel: "Petrol", bodyType: "Coupe", category: "Muscle", price: 8500000, horsepower: 450, topSpeed: 250, mileageValue: 8, engine: "5.0L Ti-VCT V8", torque: "529 Nm", transmission: "10-speed automatic", acceleration: "0-100 km/h in 4.3 sec", features: ["Active valve exhaust", "Launch control", "Digital performance cluster", "Selectable drive modes"] },
  { brand: "Lamborghini", name: "Huracan EVO", fuel: "Petrol", bodyType: "Coupe", category: "Supercar", price: 40000000, horsepower: 631, topSpeed: 325, mileageValue: 7.1, engine: "5.2L naturally aspirated V10", torque: "600 Nm", transmission: "7-speed dual clutch", acceleration: "0-100 km/h in 2.9 sec", features: ["LDVI vehicle dynamics", "Magneto-rheological suspension", "Carbon ceramic brakes", "Aerodynamic torque vectoring"] },
  { brand: "Porsche", name: "911 Turbo S", fuel: "Petrol", bodyType: "Coupe", category: "Luxury", price: 33500000, horsepower: 640, topSpeed: 330, mileageValue: 9, engine: "3.8L Twin-turbo flat-six", torque: "800 Nm", transmission: "8-speed PDK", acceleration: "0-100 km/h in 2.7 sec", features: ["PDCC active roll stabilization", "Rear axle steering", "Sport Chrono package", "Ceramic composite brakes"] },
  { brand: "Mercedes", name: "AMG GT R", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 28000000, horsepower: 577, topSpeed: 318, mileageValue: 8.5, engine: "4.0L Bi-turbo V8", torque: "700 Nm", transmission: "7-speed AMG Speedshift", acceleration: "0-100 km/h in 3.6 sec", features: ["AMG rear axle steering", "Nine-stage traction control", "Active aero profile", "Performance exhaust system"] },
  { brand: "Audi", name: "RS e-tron GT", fuel: "Electric", bodyType: "Sedan", category: "EV", price: 19500000, horsepower: 637, topSpeed: 250, mileageValue: 510, engine: "Dual electric motors", torque: "830 Nm", transmission: "2-speed rear transmission", acceleration: "0-100 km/h in 3.3 sec", features: ["800V charging architecture", "Quattro electric AWD", "Matrix LED lighting", "Adaptive air suspension"] },
  { brand: "BMW", name: "X5 M60i", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 16500000, horsepower: 523, topSpeed: 250, mileageValue: 11.3, engine: "4.4L Twin-turbo V8", torque: "750 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.3 sec", features: ["Executive lounge cabin", "Adaptive air suspension", "360-degree camera", "M Sport differential"] },
  { brand: "Tata", name: "Harrier EV", fuel: "Electric", bodyType: "SUV", category: "EV", price: 2400000, horsepower: 238, topSpeed: 200, mileageValue: 500, engine: "Dual motor electric SUV", torque: "450 Nm", transmission: "Single-speed automatic", acceleration: "0-100 km/h in 7.5 sec", features: ["Premium EV cabin", "Fast-charge ready", "Panoramic roof", "360° safety assist"] },
  { brand: "Kia", name: "EV6 GT Line", fuel: "Electric", bodyType: "SUV", category: "EV", price: 6200000, horsepower: 320, topSpeed: 260, mileageValue: 708, engine: "Dual motor AWD", torque: "605 Nm", transmission: "Single-speed automatic", acceleration: "0-100 km/h in 5.2 sec", features: ["Ultra-fast charging", "GT-inspired interior", "Vehicle-to-load", "Driver attention alert"] },
  { brand: "Mercedes", name: "EQE SUV", fuel: "Electric", bodyType: "SUV", category: "EV", price: 14000000, horsepower: 408, topSpeed: 210, mileageValue: 600, engine: "Dual motor electric drive", torque: "858 Nm", transmission: "Single-speed automatic", acceleration: "0-100 km/h in 5.1 sec", features: ["Hyperscreen layout", "Adaptive ambient lighting", "Level 2 ADAS", "Silent luxury drive"] },
  { brand: "Audi", name: "RS6 Avant", fuel: "Petrol", bodyType: "Estate", category: "Performance", price: 17500000, horsepower: 621, topSpeed: 250, mileageValue: 8.7, engine: "4.0L Twin-turbo V8", torque: "800 Nm", transmission: "8-speed Tiptronic", acceleration: "0-100 km/h in 3.6 sec", features: ["Dynamic air suspension", "Quattro AWD", "RS driver pack", "Carbon styling kit"] },
  { brand: "BMW", name: "M5 CS", fuel: "Petrol", bodyType: "Sedan", category: "Performance", price: 22500000, horsepower: 627, topSpeed: 250, mileageValue: 9.8, engine: "4.4L Twin-turbo V8", torque: "750 Nm", transmission: "8-speed M Steptronic", acceleration: "0-100 km/h in 3.4 sec", features: ["Track mode tuning", "Carbon ceramic brakes", "Executive rear seats", "Dynamic torque vectoring"] },
  { brand: "Mercedes", name: "C63 S AMG", fuel: "Petrol", bodyType: "Sedan", category: "Performance", price: 17000000, horsepower: 503, topSpeed: 250, mileageValue: 9.2, engine: "4.0L Bi-turbo V8", torque: "700 Nm", transmission: "9-speed automatic", acceleration: "0-100 km/h in 3.4 sec", features: ["AMG performance exhaust", "Track telemetry", "Active body control", "Racing-inspired cabin"] },
  { brand: "Porsche", name: "Taycan Turbo S", fuel: "Electric", bodyType: "Sedan", category: "EV", price: 20500000, horsepower: 750, topSpeed: 260, mileageValue: 420, engine: "Dual motor all-wheel-drive", torque: "1050 Nm", transmission: "2-speed automatic", acceleration: "0-100 km/h in 2.7 sec", features: ["800V fast charging", "Air suspension", "Porsche active ride", "Launch control"] },
  { brand: "Tesla", name: "Model S Plaid", fuel: "Electric", bodyType: "Sedan", category: "EV", price: 14000000, horsepower: 1020, topSpeed: 322, mileageValue: 650, engine: "Tri-motor AWD", torque: "1050 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 1.99 sec", features: ["Slimline yoke steering", "Autopilot premium", "Heated rear seats", "High-speed charging"] },
  { brand: "Tesla", name: "Model X Plaid", fuel: "Electric", bodyType: "SUV", category: "EV", price: 17000000, horsepower: 1020, topSpeed: 250, mileageValue: 600, engine: "Tri-motor AWD", torque: "1020 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 2.5 sec", features: ["Falcon wing doors", "Premium audio", "Smart air suspension", "Full self-driving"] },
  { brand: "Tesla", name: "Cybertruck", fuel: "Electric", bodyType: "Pickup", category: "EV", price: 7000000, horsepower: 845, topSpeed: 210, mileageValue: 550, engine: "Tri-motor AWD", torque: "1425 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 2.9 sec", features: ["Stainless body", "Torque vectoring", "Adaptive air suspension", "Off-road glass"] },
  { brand: "BMW", name: "i7 M70 xDrive", fuel: "Electric", bodyType: "Sedan", category: "Luxury EV", price: 23500000, horsepower: 650, topSpeed: 250, mileageValue: 625, engine: "Dual motor xDrive", torque: "1100 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 3.7 sec", features: ["Executive lounge", "Curved display", "Heated rear comfort seats", "Advanced driver assistance"] },
  { brand: "Mercedes", name: "GLS 450", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 14500000, horsepower: 362, topSpeed: 220, mileageValue: 10.6, engine: "3.0L inline-6", torque: "500 Nm", transmission: "9-speed automatic", acceleration: "0-100 km/h in 5.9 sec", features: ["3-zone luxury cabin", "Ambient light package", "AIRMATIC suspension", "Rear executive seats"] },
  { brand: "Audi", name: "Q8 e-tron", fuel: "Electric", bodyType: "SUV", category: "EV", price: 12000000, horsepower: 408, topSpeed: 200, mileageValue: 600, engine: "Dual motor quattro", torque: "664 Nm", transmission: "Single-speed automatic", acceleration: "0-100 km/h in 5.6 sec", features: ["Virtual cockpit", "Adaptive air suspension", "HD matrix lights", "Panoramic glass roof"] },
  { brand: "Porsche", name: "Cayenne Turbo", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 19500000, horsepower: 631, topSpeed: 250, mileageValue: 8.9, engine: "4.0L Twin-turbo V8", torque: "770 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.8 sec", features: ["Air suspension", "Sport chrono package", "Night vision assist", "Rear-axle steering"] },
  { brand: "Lamborghini", name: "Urus Performante", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 47500000, horsepower: 666, topSpeed: 306, mileageValue: 7.4, engine: "4.0L Twin-turbo V8", torque: "850 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.3 sec", features: ["Carbon fiber roof", "Adaptive damping", "Torque vectoring diff", "Launch control"] },
  { brand: "Ferrari", name: "Roma", fuel: "Petrol", bodyType: "Coupe", category: "Supercar", price: 34000000, horsepower: 612, topSpeed: 320, mileageValue: 8.4, engine: "3.9L Twin-turbo V8", torque: "760 Nm", transmission: "8-speed dual-clutch", acceleration: "0-100 km/h in 3.2 sec", features: ["F1-inspired steering", "Active aero profile", "Luxury cockpit", "Rear camera system"] },
  { brand: "Ferrari", name: "SF90 Stradale", fuel: "Hybrid", bodyType: "Coupe", category: "Supercar", price: 58000000, horsepower: 986, topSpeed: 340, mileageValue: 7.5, engine: "4.0L Twin-turbo V8 + electric motors", torque: "800 Nm", transmission: "8-speed dual-clutch", acceleration: "0-100 km/h in 2.5 sec", features: ["Hybrid torque fill", "Dynamic launch control", "Carbon monocoque", "Integrated telemetry"] },
  { brand: "Ferrari", name: "F8 Tributo", fuel: "Petrol", bodyType: "Coupe", category: "Supercar", price: 42000000, horsepower: 710, topSpeed: 340, mileageValue: 7.7, engine: "3.9L Twin-turbo V8", torque: "770 Nm", transmission: "7-speed dual-clutch", acceleration: "0-100 km/h in 2.9 sec", features: ["Aero channels", "Track-focused cabin", "Electronic diff", "High-performance braking"] },
  { brand: "Ferrari", name: "Purosangue", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 39500000, horsepower: 715, topSpeed: 310, mileageValue: 7.9, engine: "6.5L naturally aspirated V12", torque: "716 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.3 sec", features: ["Grand tourer cabin", "Adaptive suspension", "Bespoke leather trim", "Active rear differential"] },
  { brand: "Hyundai", name: "Ioniq 5", fuel: "Electric", bodyType: "SUV", category: "EV", price: 4600000, horsepower: 215, topSpeed: 185, mileageValue: 631, engine: "Dual motor AWD", torque: "605 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 5.2 sec", features: ["V2L charging", "Panoramic display", "Fast charging", "Relaxed seating"] },
  { brand: "Hyundai", name: "Ioniq 6", fuel: "Electric", bodyType: "Sedan", category: "EV", price: 5100000, horsepower: 325, topSpeed: 185, mileageValue: 614, engine: "Dual motor AWD", torque: "700 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 5.1 sec", features: ["Streamlined profile", "Driver attention alert", "Ultra-fast charging", "Digital cockpit"] },
  { brand: "Kia", name: "EV9 GT Line", fuel: "Electric", bodyType: "SUV", category: "EV", price: 7600000, horsepower: 384, topSpeed: 200, mileageValue: 541, engine: "Dual motor AWD", torque: "700 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 5.3 sec", features: ["3-row comfort", "Premium relaxation seats", "Driver display", "Smart cockpit"] },
  { brand: "Kia", name: "Sportage SX", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 3800000, horsepower: 227, topSpeed: 200, mileageValue: 14.5, engine: "2.0L turbo petrol", torque: "392 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 8.0 sec", features: ["Panoramic sunroof", "Advanced safety", "Ventilated seats", "Connected car tech"] },
  { brand: "Volvo", name: "XC90 Recharge", fuel: "Hybrid", bodyType: "SUV", category: "Luxury", price: 11800000, horsepower: 455, topSpeed: 210, mileageValue: 22, engine: "2.0L hybrid powertrain", torque: "640 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 5.2 sec", features: ["Pilot assist", "Premium Scandinavian cabin", "Air suspension", "Rear entertainment"] },
  { brand: "Volvo", name: "Polestar 2", fuel: "Electric", bodyType: "Hatchback", category: "EV", price: 4700000, horsepower: 408, topSpeed: 205, mileageValue: 530, engine: "Dual motor AWD", torque: "660 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 4.2 sec", features: ["Google built-in", "Aspen interior", "Fast charging", "Driver support"] },
  { brand: "Mini", name: "JCW Countryman", fuel: "Petrol", bodyType: "SUV", category: "Performance", price: 5100000, horsepower: 228, topSpeed: 225, mileageValue: 13.8, engine: "2.0L turbo", torque: "320 Nm", transmission: "7-speed dual clutch", acceleration: "0-100 km/h in 6.4 sec", features: ["Performance exhaust", "Adaptive damping", "Sport cockpit", "All-wheel drive"] },
  { brand: "Range Rover", name: "Sport SVR", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 21500000, horsepower: 575, topSpeed: 250, mileageValue: 9.5, engine: "5.0L V8 supercharged", torque: "700 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.3 sec", features: ["Terrain response", "Luxury leather cabin", "Screening roof", "Adaptive suspension"] },
  { brand: "Land Rover", name: "Defender V8", fuel: "Petrol", bodyType: "SUV", category: "Adventure", price: 12300000, horsepower: 518, topSpeed: 200, mileageValue: 9.2, engine: "5.0L V8", torque: "625 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.9 sec", features: ["Off-road terrain modes", "Twin-speed transfer box", "Heated seats", "Wade sensing"] },
  { brand: "BMW", name: "Z4 M40i", fuel: "Petrol", bodyType: "Convertible", category: "Luxury", price: 6900000, horsepower: 382, topSpeed: 250, mileageValue: 13.4, engine: "3.0L inline-6", torque: "500 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.5 sec", features: ["Adaptive top", "Drive feel control", "Sport seats", "M steering wheel"] },
  { brand: "Audi", name: "R8 V10 Performance", fuel: "Petrol", bodyType: "Coupe", category: "Supercar", price: 33000000, horsepower: 602, topSpeed: 331, mileageValue: 9.3, engine: "5.2L naturally aspirated V10", torque: "580 Nm", transmission: "7-speed S tronic", acceleration: "0-100 km/h in 3.1 sec", features: ["Laser headlights", "Magnetic ride", "Carbon trim", "Track pack"] },
  { brand: "Mercedes", name: "S580 Maybach", fuel: "Petrol", bodyType: "Sedan", category: "Luxury", price: 33000000, horsepower: 496, topSpeed: 250, mileageValue: 9.5, engine: "4.0L Twin-turbo V8", torque: "700 Nm", transmission: "9-speed automatic", acceleration: "0-100 km/h in 4.4 sec", features: ["Executive rear lounge", "Maybach interior", "Surround cameras", "Massage seats"] },
  { brand: "Bentley", name: "Continental GT", fuel: "Petrol", bodyType: "Coupe", category: "Luxury", price: 29000000, horsepower: 650, topSpeed: 335, mileageValue: 8.6, engine: "4.0L Twin-turbo V8", torque: "770 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.6 sec", features: ["Handcrafted cabin", "Air suspension", "Luxury rear seating", "Active anti-roll control"] },
  { brand: "Rolls Royce", name: "Ghost", fuel: "Petrol", bodyType: "Sedan", category: "Luxury", price: 75000000, horsepower: 563, topSpeed: 250, mileageValue: 8.3, engine: "6.7L V12", torque: "850 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.8 sec", features: ["Starlight headliner", "Night vision", "Grand rear lounge", "Silent ride"] },
  { brand: "Maserati", name: "MC20", fuel: "Petrol", bodyType: "Coupe", category: "Supercar", price: 26000000, horsepower: 621, topSpeed: 325, mileageValue: 11, engine: "3.0L Twin-turbo V6", torque: "730 Nm", transmission: "8-speed dual clutch", acceleration: "0-100 km/h in 2.9 sec", features: ["Carbon monocoque", "Race-derived suspension", "Active aero", "Adventurous cabin"] },
  { brand: "Alfa Romeo", name: "Giulia Quadrifoglio", fuel: "Petrol", bodyType: "Sedan", category: "Performance", price: 6200000, horsepower: 505, topSpeed: 191, mileageValue: 10.2, engine: "2.9L Twin-turbo V6", torque: "600 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.8 sec", features: ["Race mode", "Limited slip diff", "Carbon accents", "Driver focus cockpit"] },
  { brand: "Jaguar", name: "F-Type R", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 12000000, horsepower: 575, topSpeed: 250, mileageValue: 9.8, engine: "5.0L V8 supercharged", torque: "700 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.5 sec", features: ["Active exhaust", "Adaptive dynamics", "Leather sports cockpit", "Responsive steering"] },
  { brand: "Lexus", name: "IS 500 F Sport", fuel: "Petrol", bodyType: "Sedan", category: "Performance", price: 7600000, horsepower: 472, topSpeed: 250, mileageValue: 10.4, engine: "5.0L V8", torque: "535 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.5 sec", features: ["Sport diff", "Track handling", "Luxury cabin", "Dynamic radar cruise"] },
  { brand: "Acura", name: "Type S", fuel: "Petrol", bodyType: "Sedan", category: "Performance", price: 8200000, horsepower: 355, topSpeed: 230, mileageValue: 11.2, engine: "2.0L turbo V4", torque: "476 Nm", transmission: "10-speed automatic", acceleration: "0-100 km/h in 5.0 sec", features: ["Precision handling", "Adaptive dampers", "Four-wheel steering", "Premium audio"] },
  { brand: "Nissan", name: "GT-R Nismo", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 24500000, horsepower: 600, topSpeed: 320, mileageValue: 8.1, engine: "3.8L Twin-turbo V6", torque: "652 Nm", transmission: "6-speed dual clutch", acceleration: "0-100 km/h in 2.9 sec", features: ["Nismo aero package", "Launch control", "Track-tuned suspension", "Carbon interior trim"] },
  { brand: "Chevrolet", name: "Corvette Stingray", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 13500000, horsepower: 495, topSpeed: 290, mileageValue: 12.8, engine: "6.2L V8", torque: "637 Nm", transmission: "8-speed dual clutch", acceleration: "0-100 km/h in 3.8 sec", features: ["Magnetic ride control", "Performance exhaust", "Driver mode selector", "Carbon accent trim"] },
  { brand: "Dodge", name: "Challenger SRT Hellcat", fuel: "Petrol", bodyType: "Coupe", category: "Muscle", price: 9600000, horsepower: 717, topSpeed: 290, mileageValue: 8.9, engine: "6.2L supercharged V8", torque: "881 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.6 sec", features: ["Widebody stance", "Launch assist", "Performance seating", "Active exhaust"] },
  { brand: "Maserati", name: "Ghibli Trofeo", fuel: "Petrol", bodyType: "Sedan", category: "Luxury", price: 13100000, horsepower: 580, topSpeed: 290, mileageValue: 9.6, engine: "3.8L Twin-turbo V8", torque: "730 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.9 sec", features: ["Italian luxury cabin", "Carbon aero kit", "Active damping", "Grand touring comfort"] },
  { brand: "Toyota", name: "GR Supra", fuel: "Petrol", bodyType: "Coupe", category: "Performance", price: 5900000, horsepower: 382, topSpeed: 250, mileageValue: 11.4, engine: "3.0L inline-6", torque: "500 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.9 sec", features: ["Launch control", "Adaptive suspension", "Sport mode", "Recaro seats"] },
  { brand: "Mazda", name: "MX-5 2.0", fuel: "Petrol", bodyType: "Convertible", category: "Roadster", price: 3100000, horsepower: 181, topSpeed: 220, mileageValue: 14.2, engine: "2.0L naturally aspirated", torque: "205 Nm", transmission: "6-speed manual", acceleration: "0-100 km/h in 6.1 sec", features: ["Rear-wheel drive", "Open-top joyride", "Limited slip diff", "Driver-focused cockpit"] },
  { brand: "Porsche", name: "Panthera", fuel: "Hybrid", bodyType: "SUV", category: "Luxury", price: 28000000, horsepower: 750, topSpeed: 280, mileageValue: 11.5, engine: "4.0L V8 + hybrid system", torque: "900 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 3.1 sec", features: ["Hybrid boost", "Air suspension", "Adaptive ride height", "Sport chrono management"] },
  { brand: "BMW", name: "X7 M50d", fuel: "Diesel", bodyType: "SUV", category: "Luxury", price: 18500000, horsepower: 400, topSpeed: 250, mileageValue: 15.1, engine: "3.0L diesel inline-6", torque: "760 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 5.3 sec", features: ["Executive lounge", "Road braking assist", "Panoramic roof", "Adaptive comfort mode"] },
  { brand: "Mercedes", name: "GLE 63 S", fuel: "Petrol", bodyType: "SUV", category: "Performance", price: 16000000, horsepower: 603, topSpeed: 250, mileageValue: 9.8, engine: "4.0L biturbo V8", torque: "850 Nm", transmission: "9-speed automatic", acceleration: "0-100 km/h in 3.7 sec", features: ["AMG performance package", "Track mode", "Luxury rear seats", "Dynamic body control"] },
  { brand: "Audi", name: "SQ8", fuel: "Petrol", bodyType: "SUV", category: "Luxury", price: 15000000, horsepower: 500, topSpeed: 250, mileageValue: 9.4, engine: "4.0L Twin-turbo V8", torque: "770 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 4.1 sec", features: ["Sport differential", "Adaptive air suspension", "Quattro drive", "Virtual cockpit"] },
  { brand: "Kia", name: "Carnival Limousine", fuel: "Diesel", bodyType: "MPV", category: "Luxury", price: 4400000, horsepower: 197, topSpeed: 180, mileageValue: 16.5, engine: "2.2L diesel", torque: "440 Nm", transmission: "8-speed automatic", acceleration: "0-100 km/h in 10.5 sec", features: ["VIP lounge seats", "Dual sunroofs", "Rear captain chairs", "Smart control panel"] },
  { brand: "Mahindra", name: "Thar Roxx", fuel: "Diesel", bodyType: "SUV", category: "Adventure", price: 2200000, horsepower: 150, topSpeed: 160, mileageValue: 17.6, engine: "2.2L diesel", torque: "450 Nm", transmission: "6-speed automatic", acceleration: "0-100 km/h in 9.5 sec", features: ["4x4 capability", "Adventure package", "Connected tech", "Adventure roof rack"] },
  { brand: "Mahindra", name: "BE 6", fuel: "Electric", bodyType: "SUV", category: "EV", price: 2700000, horsepower: 350, topSpeed: 200, mileageValue: 550, engine: "Dual motor EV", torque: "500 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 5.5 sec", features: ["Fast charge ready", "Smart cabin", "AI assistant", "High ground clearance"] },
  { brand: "MG", name: "Cyberster", fuel: "Electric", bodyType: "Convertible", category: "EV", price: 5400000, horsepower: 288, topSpeed: 200, mileageValue: 580, engine: "Dual motor EV", torque: "475 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 3.2 sec", features: ["Folding hardtop", "Luxury EV interior", "Drive modes", "Wireless charging"] },
  { brand: "MG", name: "ZS EV", fuel: "Electric", bodyType: "SUV", category: "EV", price: 2600000, horsepower: 176, topSpeed: 180, mileageValue: 500, engine: "Single motor EV", torque: "280 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 8.2 sec", features: ["Space-efficient cabin", "Touch display", "Fast charging", "Smart connectivity"] },
  { brand: "Tata", name: "Nexon EV Max", fuel: "Electric", bodyType: "SUV", category: "EV", price: 1900000, horsepower: 143, topSpeed: 160, mileageValue: 453, engine: "Single motor EV", torque: "215 Nm", transmission: "Single-speed", acceleration: "0-100 km/h in 9.0 sec", features: ["Large touchscreen", "Interior ambient lighting", "Fast charging", "Safety suite"] },
  { brand: "Tata", name: "Altroz Racer", fuel: "Petrol", bodyType: "Hatchback", category: "Performance", price: 1000000, horsepower: 120, topSpeed: 180, mileageValue: 18.3, engine: "1.2L turbo petrol", torque: "170 Nm", transmission: "6-speed manual", acceleration: "0-100 km/h in 10 sec", features: ["Sporty cabin", "Turbo response", "High speed stability", "Large hatch boot"] }
];

window.DEFAULT_ADMIN_DETAILS = {
  id: "admin-01",
  name: "Astra Motors Admin",
  username: "admin",
  password: "neon@123",
  email: "admin@astramotors.in",
  phone: "+91 98765 43210",
  role: "Showroom Director"
};

window.DEFAULT_PRODUCTS = PRODUCT_SEEDS.map((seed, index) => buildCarSeed(seed, index));
