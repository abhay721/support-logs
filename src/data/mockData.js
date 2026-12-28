export const DEPARTMENTS = [
  'MD / Founder Office',
  'COO',
  'IT Support & DevOps',
  'HR',
  'IT Development',
  'SEO & Marketing',
  'BDE',
  'Project Coordinator & Manager',
  'Logistics',
  'Travel - FlightDaddy',
  'Travel - Millwoods Travel',
  'Ticketing Support',
  'Conference Room',
  'Accounts',
];

export const LOGISTICS_SUB_TEAMS = ['GGL', 'CL'];

export const ASSET_CATEGORIES = {
  CPU: { prefix: 'DTPL', requiresMac: true, hasSpecs: true, hasGpu: true },
  Laptop: { prefix: 'DTPL', requiresMac: true, hasSpecs: true, hasGpu: true },
  Monitor: { prefix: 'MON', requiresMac: false, hasSpecs: false, hasGpu: false },
  Keyboard: { prefix: 'KB', requiresMac: false, hasSpecs: false, hasGpu: false },
  Mouse: { prefix: 'MOS', requiresMac: false, hasSpecs: false, hasGpu: false },
  UPS: { prefix: 'UPS', requiresMac: false, hasSpecs: false, hasGpu: false },
  Headphone: { prefix: 'HDP', requiresMac: false, hasSpecs: false, hasGpu: false },
  'Business Phone': { prefix: 'M', requiresMac: false, hasSpecs: false, hasGpu: false },
  'Mac Mini': { prefix: 'MAC', requiresMac: true, hasSpecs: true, hasGpu: true },
  'IP Phone': { prefix: 'IPP', requiresMac: true, hasSpecs: false, hasGpu: false },
};

export const ASSET_STATUSES = ['In Stock', 'Assigned', 'Faulty'];
export const HOLDER_STATUSES = ['Active', 'Left'];

/**
 * 60 holders across all 14 departments:
 * - MD / Founder Office: 1 (isManager: true)
 * - COO: 1 (isManager: true)
 * - Conference Room: 1 shared room (isRoom: true)
 * - Operational departments: 5–6 holders each (Logistics: 3 GGL + 3 CL)
 * - Travel - FlightDaddy & Travel - Millwoods Travel: 5 each, ALL assigned an IP Phone (IPP)
 * - Departments without a default manager (to showcase "No Manager Assigned"): HR, BDE, Accounts
 */
export const INITIAL_HOLDERS = [
  // MD / Founder Office (1)
  { holderId: 'HLD-001', name: 'Shaman', optionalEmpId: 'EMP-001', department: 'MD / Founder Office', subTeam: null, isRoom: false, isManager: true, status: 'Active' },

  // COO (1)
  { holderId: 'HLD-002', name:'Nitish', optionalEmpId: 'EMP-002', department: 'COO', subTeam: null, isRoom: false, isManager: true, status: 'Active' },

  // IT Support & DevOps (5)
  { holderId: 'HLD-003', name: 'Vikram Nair', optionalEmpId: 'EMP-101', department: 'IT Support & DevOps', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-004', name: 'Devinder Pal', optionalEmpId: 'EMP-102', department: 'IT Support & DevOps', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-005', name: 'Kunal Arora', optionalEmpId: 'EMP-103', department: 'IT Support & DevOps', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-006', name: 'Harsh Vardhan', optionalEmpId: 'EMP-104', department: 'IT Support & DevOps', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-007', name: 'Nikhil Sethi', optionalEmpId: 'EMP-105', department: 'IT Support & DevOps', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // HR (5 — intentionally no manager assigned)
  { holderId: 'HLD-008', name: 'Neha Kapoor', optionalEmpId: 'EMP-111', department: 'HR', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-009', name: 'Simran Gill', optionalEmpId: 'EMP-112', department: 'HR', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-010', name: 'Ritika Jain', optionalEmpId: 'EMP-113', department: 'HR', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-011', name: 'Shruti Mishra', optionalEmpId: 'EMP-114', department: 'HR', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-012', name: 'Anjali Tiwari', optionalEmpId: 'EMP-115', department: 'HR', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // IT Development (6)
  { holderId: 'HLD-013', name: 'Rohan Kulkarni', optionalEmpId: 'EMP-121', department: 'IT Development', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-014', name: 'Aditi Menon', optionalEmpId: 'EMP-122', department: 'IT Development', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-015', name: 'Pranav Sawant', optionalEmpId: 'EMP-123', department: 'IT Development', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-016', name: 'Ishaan Bhatia', optionalEmpId: 'EMP-124', department: 'IT Development', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-017', name: 'Kavya Reddy', optionalEmpId: 'EMP-125', department: 'IT Development', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-018', name: 'Devansh Saxena', optionalEmpId: 'EMP-126', department: 'IT Development', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // SEO & Marketing (5)
  { holderId: 'HLD-019', name: 'Ananya Verma', optionalEmpId: 'EMP-131', department: 'SEO & Marketing', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-020', name: 'Tanya Khanna', optionalEmpId: 'EMP-132', department: 'SEO & Marketing', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-021', name: 'Mohit Chawla', optionalEmpId: 'EMP-133', department: 'SEO & Marketing', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-022', name: 'Riya Malhotra', optionalEmpId: 'EMP-134', department: 'SEO & Marketing', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-023', name: 'Saurabh Garg', optionalEmpId: 'EMP-135', department: 'SEO & Marketing', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // BDE (5 — intentionally no manager assigned)
  { holderId: 'HLD-024', name: 'Karan Malhotra', optionalEmpId: 'EMP-141', department: 'BDE', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-025', name: 'Varun Oberoi', optionalEmpId: 'EMP-142', department: 'BDE', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-026', name: 'Nandini Rawat', optionalEmpId: 'EMP-143', department: 'BDE', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-027', name: 'Gaurav Singhal', optionalEmpId: 'EMP-144', department: 'BDE', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-028', name: 'Aakash Grover', optionalEmpId: 'EMP-145', department: 'BDE', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // Project Coordinator & Manager (5)
  { holderId: 'HLD-029', name: 'Sneha Iyer', optionalEmpId: 'EMP-151', department: 'Project Coordinator & Manager', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-030', name: 'Pallavi Kulkarni', optionalEmpId: 'EMP-152', department: 'Project Coordinator & Manager', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-031', name: 'Abhishek Sinha', optionalEmpId: 'EMP-153', department: 'Project Coordinator & Manager', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-032', name: 'Divya Menon', optionalEmpId: 'EMP-154', department: 'Project Coordinator & Manager', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-033', name: 'Mayank Tripathi', optionalEmpId: 'EMP-155', department: 'Project Coordinator & Manager', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // Logistics (6: 3 GGL + 3 CL)
  { holderId: 'HLD-034', name: 'Arjun Patel', optionalEmpId: 'EMP-161', department: 'Logistics', subTeam: 'GGL', isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-035', name: 'Sandeep Rana', optionalEmpId: 'EMP-162', department: 'Logistics', subTeam: 'GGL', isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-036', name: 'Manish Yadav', optionalEmpId: 'EMP-163', department: 'Logistics', subTeam: 'GGL', isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-037', name: 'Deepak Joshi', optionalEmpId: 'EMP-164', department: 'Logistics', subTeam: 'CL', isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-038', name: 'Ravi Thakur', optionalEmpId: 'EMP-165', department: 'Logistics', subTeam: 'CL', isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-039', name: 'Pankaj Verma', optionalEmpId: 'EMP-166', department: 'Logistics', subTeam: 'CL', isRoom: false, isManager: false, status: 'Active' },

  // Travel - FlightDaddy (5 — all assigned IP Phones)
  { holderId: 'HLD-040', name: 'Meera Krishnan', optionalEmpId: 'EMP-171', department: 'Travel - FlightDaddy', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-041', name: 'Kabir Chopra', optionalEmpId: 'EMP-172', department: 'Travel - FlightDaddy', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-042', name: 'Isha Bedi', optionalEmpId: 'EMP-173', department: 'Travel - FlightDaddy', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-043', name: 'Sahil Dogra', optionalEmpId: 'EMP-174', department: 'Travel - FlightDaddy', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-044', name: 'Kriti Bansal', optionalEmpId: 'EMP-175', department: 'Travel - FlightDaddy', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // Travel - Millwoods Travel (5 — all assigned IP Phones)
  { holderId: 'HLD-045', name: 'Siddharth Rao', optionalEmpId: 'EMP-181', department: 'Travel - Millwoods Travel', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-046', name: 'Nisha Parmar', optionalEmpId: 'EMP-182', department: 'Travel - Millwoods Travel', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-047', name: 'Tarun Sood', optionalEmpId: 'EMP-183', department: 'Travel - Millwoods Travel', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-048', name: 'Mansi Goyal', optionalEmpId: 'EMP-184', department: 'Travel - Millwoods Travel', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-049', name: 'Yashwant Negi', optionalEmpId: 'EMP-185', department: 'Travel - Millwoods Travel', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // Ticketing Support (5)
  { holderId: 'HLD-050', name: 'Pooja Sharma', optionalEmpId: 'EMP-191', department: 'Ticketing Support', subTeam: null, isRoom: false, isManager: true, status: 'Active' },
  { holderId: 'HLD-051', name: 'Amanpreet Kaur', optionalEmpId: 'EMP-192', department: 'Ticketing Support', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-052', name: 'Vivek Dubey', optionalEmpId: 'EMP-193', department: 'Ticketing Support', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-053', name: 'Bhavna Shukla', optionalEmpId: 'EMP-194', department: 'Ticketing Support', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-054', name: 'Sagar Bhatt', optionalEmpId: 'EMP-195', department: 'Ticketing Support', subTeam: null, isRoom: false, isManager: false, status: 'Active' },

  // Conference Room (1 shared room)
  { holderId: 'HLD-055', name: 'Main Conference Room', optionalEmpId: null, department: 'Conference Room', subTeam: null, isRoom: true, isManager: false, status: 'Active' },

  // Accounts (5 — intentionally no manager assigned)
  { holderId: 'HLD-056', name: 'Rajesh Gupta', optionalEmpId: 'EMP-201', department: 'Accounts', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-057', name: 'Suman Agarwal', optionalEmpId: 'EMP-202', department: 'Accounts', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-058', name: 'Dinesh Jindal', optionalEmpId: 'EMP-203', department: 'Accounts', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-059', name: 'Rekha Mahajan', optionalEmpId: 'EMP-204', department: 'Accounts', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
  { holderId: 'HLD-060', name: 'Pradeep Bansal', optionalEmpId: 'EMP-205', department: 'Accounts', subTeam: null, isRoom: false, isManager: false, status: 'Active' },
];

const pad3 = (n) => String(n).padStart(3, '0');
const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, '0');
const makeMac = (oui, seq) => `${oui}:${hex2(Math.floor(seq / 256) % 256)}:${hex2(seq % 256)}`;

const makeCompute = (seq, category, spec, systemName, assignedTo, status = 'Assigned', notes = '') => ({
  tagId: `DTPL-${pad3(seq)}`,
  category,
  brand: spec.brand,
  systemName,
  macAddress: makeMac(category === 'CPU' ? '00:1A:2B:3C' : 'E8:6A:64:10', seq),
  processor: spec.processor,
  ram: spec.ram,
  storage: spec.storage,
  gpu: spec.gpu,
  status: assignedTo ? 'Assigned' : status,
  assignedTo,
  notes,
});

const makeMacMini = (seq, spec, systemName, assignedTo, status = 'Assigned', notes = '') => ({
  tagId: `MAC-${pad3(seq)}`,
  category: 'Mac Mini',
  brand: spec.brand,
  systemName,
  macAddress: makeMac('F0:18:98:AA', seq),
  processor: spec.processor,
  ram: spec.ram,
  storage: spec.storage,
  gpu: spec.gpu,
  status: assignedTo ? 'Assigned' : status,
  assignedTo,
  notes,
});

const makeIpPhone = (seq, brand, systemName, assignedTo, status = 'Assigned', notes = '') => ({
  tagId: `IPP-${pad3(seq)}`,
  category: 'IP Phone',
  brand,
  systemName,
  macAddress: makeMac('80:5E:C0:41', seq),
  processor: null,
  ram: null,
  storage: null,
  gpu: null,
  status: assignedTo ? 'Assigned' : status,
  assignedTo,
  notes,
});

const makePeripheral = (prefix, seq, category, brand, assignedTo, status = 'Assigned', notes = '') => ({
  tagId: `${prefix}-${pad3(seq)}`,
  category,
  brand,
  systemName: null,
  macAddress: null,
  processor: null,
  ram: null,
  storage: null,
  gpu: null,
  status: assignedTo ? 'Assigned' : status,
  assignedTo,
  notes,
});

const LAPTOP_SPECS = [
  { brand: 'Apple MacBook Pro 14"', processor: 'Apple M3 Pro (11-core)', ram: '18 GB', storage: '512 GB NVMe SSD', gpu: 'Apple 14-core GPU' },
  { brand: 'Dell Latitude 7440', processor: 'Intel Core i7-1365U', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'Intel Iris Xe Graphics' },
  { brand: 'Lenovo ThinkPad T14 Gen 4', processor: 'Intel Core i5-1345U', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'Intel Iris Xe Graphics' },
  { brand: 'HP EliteBook 840 G10', processor: 'Intel Core i7-1355U', ram: '32 GB', storage: '1 TB NVMe SSD', gpu: 'Intel Iris Xe Graphics' },
  { brand: 'Lenovo ThinkPad E14 Gen 5', processor: 'AMD Ryzen 5 7530U', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'AMD Radeon Integrated' },
];

const CPU_SPECS = [
  { brand: 'Dell OptiPlex 7010 Tower', processor: 'Intel Core i7-13700', ram: '32 GB', storage: '1 TB NVMe SSD', gpu: 'NVIDIA T1000 4GB' },
  { brand: 'Custom Desktop Workstation', processor: 'AMD Ryzen 7 5700X', ram: '32 GB', storage: '1 TB NVMe + 2 TB HDD', gpu: 'NVIDIA RTX 3060 12GB' },
  { brand: 'Dell OptiPlex 5000 SFF', processor: 'Intel Core i5-12500', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'Intel UHD Graphics 770' },
  { brand: 'HP ProDesk 400 G9', processor: 'Intel Core i5-12400', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'Intel UHD Graphics 730' },
  { brand: 'Lenovo ThinkCentre M70t', processor: 'Intel Core i5-13400', ram: '16 GB', storage: '512 GB NVMe SSD', gpu: 'Intel UHD Graphics 730' },
];

const MAC_SPECS = [
  { brand: 'Apple Mac Mini (M2 Pro)', processor: 'Apple M2 Pro (10-core)', ram: '16 GB', storage: '512 GB SSD', gpu: 'Apple 16-core GPU' },
  { brand: 'Apple Mac Mini (M2)', processor: 'Apple M2 (8-core)', ram: '16 GB', storage: '512 GB SSD', gpu: 'Apple 10-core GPU' },
  { brand: 'Apple Mac Mini (M2)', processor: 'Apple M2 (8-core)', ram: '8 GB', storage: '256 GB SSD', gpu: 'Apple 10-core GPU' },
];

const DEPT_CODE = {
  'MD / Founder Office': 'MD',
  COO: 'COO',
  'IT Support & DevOps': 'IT',
  HR: 'HR',
  'IT Development': 'DEV',
  'SEO & Marketing': 'SEO',
  BDE: 'BDE',
  'Project Coordinator & Manager': 'PCM',
  Logistics: 'LOG',
  'Travel - FlightDaddy': 'FD',
  'Travel - Millwoods Travel': 'MW',
  'Ticketing Support': 'TKT',
  'Conference Room': 'CONF',
  Accounts: 'ACC',
};

const MONITOR_BRANDS = ['Dell UltraSharp U2723QE 27"', 'LG 27UP850-W 27"', 'Dell P2422H 24"', 'HP E24 G5 24"'];
const KB_BRANDS = ['Logitech MX Keys S', 'Keychron K2 Pro', 'Dell KB216 Wired', 'HP 150 Wired'];
const MOS_BRANDS = ['Logitech MX Master 3S', 'Logitech M720 Triathlon', 'Dell MS116 Wired', 'HP Z3700 Wireless'];
const UPS_BRANDS = ['APC Back-UPS Pro 1500VA', 'APC Back-UPS 600VA', 'Microtek Legend 1000VA', 'Eaton 5E 850VA'];
const HDP_BRANDS = ['Jabra Evolve2 65', 'Poly Blackwire 3220', 'Sony WH-CH720N', 'Logitech H390 USB'];
const BIZ_PHONE_BRANDS = ['Apple iPhone 15 (128GB)', 'Samsung Galaxy S24', 'Samsung Galaxy A55 5G'];
const IPP_BRANDS = ['Yealink SIP-T43U', 'Grandstream GXP2135', 'Yealink SIP-T33G', 'Cisco IP Phone 7841'];

function buildInitialAssets() {
  const assets = [];
  let dtpl = 1;
  let mac = 1;
  let mon = 1;
  let kb = 1;
  let mos = 1;
  let ups = 1;
  let hdp = 1;
  let mob = 1;
  let ipp = 1;

  // Primary system per active person (59 people)
  const laptopDepts = new Set(['MD / Founder Office', 'COO', 'HR', 'BDE', 'Project Coordinator & Manager']);
  const deptSeq = {};

  INITIAL_HOLDERS.forEach((holder) => {
    if (holder.isRoom) return;
    const code = DEPT_CODE[holder.department] || 'ORG';
    deptSeq[code] = (deptSeq[code] || 0) + 1;
    const num = String(deptSeq[code]).padStart(2, '0');

    // IT Development gets a mix of Mac Mini and Laptops
    if (holder.department === 'IT Development' && holder.holderId === 'HLD-014') {
      assets.push(makeMacMini(mac++, MAC_SPECS[0], `SL-${code}-MAC${num}`, holder.holderId, 'Assigned', 'Dedicated iOS & macOS build node.'));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[0], holder.holderId));
      assets.push(makePeripheral('KB', kb++, 'Keyboard', KB_BRANDS[1], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[0], holder.holderId));
      return;
    }

    const isLaptop = laptopDepts.has(holder.department) || (holder.department === 'IT Development');
    const isDesktopDept = ['Logistics', 'Travel - FlightDaddy', 'Travel - Millwoods Travel', 'Ticketing Support', 'Accounts', 'SEO & Marketing'].includes(holder.department);

    if (holder.holderId === 'HLD-001') {
      assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[0], 'SL-MD-MBP01', holder.holderId, 'Assigned', 'Primary executive laptop with AppleCare+.'));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[0], holder.holderId, 'Assigned', '4K USB-C hub monitor.'));
      assets.push(makePeripheral('KB', kb++, 'Keyboard', KB_BRANDS[0], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[0], holder.holderId));
      assets.push(makePeripheral('M', mob++, 'Business Phone', BIZ_PHONE_BRANDS[0], holder.holderId, 'Assigned', 'Executive corporate SIM.'));
    } else if (holder.holderId === 'HLD-002') {
      assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[1], 'SL-COO-LT01', holder.holderId, 'Assigned', 'Issued with USB-C travel dock.'));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[1], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[0], holder.holderId));
      assets.push(makePeripheral('M', mob++, 'Business Phone', BIZ_PHONE_BRANDS[1], holder.holderId));
    } else if (holder.holderId === 'HLD-003') {
      // 1-to-many example: Vikram Nair has 1 CPU + 1 Laptop (both DTPL) + 2 UPS
      assets.push(makeCompute(dtpl++, 'CPU', CPU_SPECS[0], 'SL-IT-WS01', holder.holderId, 'Assigned', 'Primary DevOps monitoring workstation.'));
      assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[2], 'SL-IT-LT01', holder.holderId, 'Assigned', 'On-call incident response laptop (multi-DTPL).'));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[1], holder.holderId));
      assets.push(makePeripheral('KB', kb++, 'Keyboard', KB_BRANDS[1], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[0], holder.holderId));
      assets.push(makePeripheral('UPS', ups++, 'UPS', UPS_BRANDS[0], holder.holderId, 'Assigned', 'Primary rack & workstation backup.'));
      assets.push(makePeripheral('UPS', ups++, 'UPS', UPS_BRANDS[1], holder.holderId, 'Assigned', 'Secondary bench backup (multi-UPS holder).'));
    } else if (holder.holderId === 'HLD-013') {
      // 1-to-many example: Rohan Kulkarni has 2 Laptops + 1 Mac Mini
      assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[3], 'SL-DEV-LT01', holder.holderId, 'Assigned', 'Primary full-stack dev laptop.'));
      assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[4], 'SL-DEV-LT02', holder.holderId, 'Assigned', 'Secondary Linux QA laptop (multi-DTPL holder).'));
      assets.push(makeMacMini(mac++, MAC_SPECS[0], 'SL-DEV-MAC02', holder.holderId, 'Assigned', 'iOS Simulator & CI build runner.'));
      assets.push(makePeripheral('KB', kb++, 'Keyboard', KB_BRANDS[1], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[1], holder.holderId));
    } else if (isLaptop) {
      const spec = LAPTOP_SPECS[dtpl % LAPTOP_SPECS.length];
      assets.push(makeCompute(dtpl++, 'Laptop', spec, `SL-${code}-LT${num}`, holder.holderId));
      if (holder.department === 'IT Development' || holder.isManager) {
        assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[mon % MONITOR_BRANDS.length], holder.holderId));
      }
      if (holder.department === 'BDE' || holder.department === 'Project Coordinator & Manager') {
        assets.push(makePeripheral('M', mob++, 'Business Phone', BIZ_PHONE_BRANDS[mob % BIZ_PHONE_BRANDS.length], holder.holderId));
      }
      if (holder.department === 'HR' || holder.department === 'Project Coordinator & Manager') {
        assets.push(makePeripheral('HDP', hdp++, 'Headphone', HDP_BRANDS[hdp % HDP_BRANDS.length], holder.holderId));
      }
    } else if (isDesktopDept) {
      const spec = CPU_SPECS[dtpl % CPU_SPECS.length];
      assets.push(makeCompute(dtpl++, 'CPU', spec, `SL-${code}-${holder.subTeam ? holder.subTeam : 'WS'}${num}`, holder.holderId));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[mon % MONITOR_BRANDS.length], holder.holderId));
      assets.push(makePeripheral('KB', kb++, 'Keyboard', KB_BRANDS[kb % KB_BRANDS.length], holder.holderId));
      assets.push(makePeripheral('MOS', mos++, 'Mouse', MOS_BRANDS[mos % MOS_BRANDS.length], holder.holderId));
      if (holder.department === 'Logistics' || holder.department === 'Accounts') {
        assets.push(makePeripheral('UPS', ups++, 'UPS', UPS_BRANDS[ups % 3], holder.holderId));
      }
      if (holder.department === 'Logistics' && holder.subTeam === 'CL' && holder.holderId === 'HLD-037') {
        assets.push(makePeripheral('M', mob++, 'Business Phone', BIZ_PHONE_BRANDS[2], holder.holderId, 'Assigned', 'CL field dispatch handset.'));
      }
      if (holder.department === 'Ticketing Support') {
        assets.push(makePeripheral('HDP', hdp++, 'Headphone', HDP_BRANDS[1], holder.holderId, 'Assigned', 'USB noise-canceling call headset.'));
      }
    } else {
      // Remaining IT Support & DevOps engineers
      const spec = CPU_SPECS[dtpl % CPU_SPECS.length];
      assets.push(makeCompute(dtpl++, 'CPU', spec, `SL-${code}-WS${num}`, holder.holderId));
      assets.push(makePeripheral('MON', mon++, 'Monitor', MONITOR_BRANDS[2], holder.holderId));
      assets.push(makePeripheral('UPS', ups++, 'UPS', UPS_BRANDS[0], holder.holderId));
    }

    // ALL FlightDaddy (5) & Millwoods Travel (5) holders MUST have an IP Phone
    if (holder.department === 'Travel - FlightDaddy') {
      assets.push(makeIpPhone(ipp++, IPP_BRANDS[ipp % IPP_BRANDS.length], `SL-FD-IPP${num}`, holder.holderId, 'Assigned', `FlightDaddy desk line (Ext. 20${deptSeq[code]}).`));
      // 1-to-many example: FlightDaddy Manager holds 2 IP Phones
      if (holder.holderId === 'HLD-040') {
        assets.push(makeIpPhone(ipp++, 'Grandstream GXP2135', 'SL-FD-IPP09', holder.holderId, 'Assigned', 'FlightDaddy escalation line (Ext. 209, multi-IPP).'));
      }
    } else if (holder.department === 'Travel - Millwoods Travel') {
      assets.push(makeIpPhone(ipp++, IPP_BRANDS[ipp % IPP_BRANDS.length], `SL-MW-IPP${num}`, holder.holderId, 'Assigned', `Millwoods reservation line (Ext. 30${deptSeq[code]}).`));
    } else if (holder.holderId === 'HLD-050') {
      assets.push(makeIpPhone(ipp++, 'Cisco IP Phone 7841', 'SL-TKT-IPP01', holder.holderId, 'Assigned', 'Ticketing Support queue line (Ext. 401).'));
    }
  });

  // Main Conference Room (shared room — 2 Monitors + 1 Mac Mini + 1 IP Phone)
  assets.push(makeMacMini(mac++, MAC_SPECS[2], 'SL-CONF-MAC01', 'HLD-055', 'Assigned', 'Mounted behind main display for Zoom/Meet control.'));
  assets.push(makePeripheral('MON', mon++, 'Monitor', 'Samsung 55" Flip Pro Display', 'HLD-055', 'Assigned', 'Primary wall display (HDMI 1).'));
  assets.push(makePeripheral('MON', mon++, 'Monitor', 'LG 55" Smart Signage Display', 'HLD-055', 'Assigned', 'Secondary presentation screen (multi-Monitor).'));
  assets.push(makeIpPhone(ipp++, 'Polycom VVX 250', 'SL-CONF-IPP01', 'HLD-055', 'Assigned', 'Conference room speakerphone bridge (Ext. 100).'));

  // ~12 In Stock Backup Assets across categories
  assets.push(makeCompute(dtpl++, 'CPU', CPU_SPECS[4], 'SL-STK-WS01', null, 'In Stock', 'Freshly imaged Windows 11 Pro spare desktop.'));
  assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[1], 'SL-STK-LT01', null, 'In Stock', 'Ready-to-deploy backup Dell Latitude.'));
  assets.push(makeCompute(dtpl++, 'Laptop', LAPTOP_SPECS[2], 'SL-STK-LT02', null, 'In Stock', 'Spare ThinkPad T14 in IT store cabinet.'));
  assets.push(makeMacMini(mac++, MAC_SPECS[1], 'SL-STK-MAC01', null, 'In Stock', 'Erased and ready for dev or design assignment.'));
  assets.push(makePeripheral('MON', mon++, 'Monitor', 'Dell P2422H 24"', null, 'In Stock', 'Sealed spare monitor in IT store.'));
  assets.push(makePeripheral('MON', mon++, 'Monitor', 'HP E24 G5 24"', null, 'In Stock', 'Tested spare 24" display.'));
  assets.push(makePeripheral('KB', kb++, 'Keyboard', 'Dell KB216 Wired', null, 'In Stock', 'Unopened spare keyboard.'));
  assets.push(makePeripheral('MOS', mos++, 'Mouse', 'HP Z3700 Wireless', null, 'In Stock', 'Spare wireless mouse drawer B2.'));
  assets.push(makePeripheral('UPS', ups++, 'UPS', 'Microtek Legend 1000VA', null, 'In Stock', 'Fully charged spare UPS.'));
  assets.push(makePeripheral('HDP', hdp++, 'Headphone', 'Poly Blackwire 3220', null, 'In Stock', 'Sanitized spare USB headset.'));
  assets.push(makePeripheral('M', mob++, 'Business Phone', 'Samsung Galaxy A55 5G', null, 'In Stock', 'Wiped spare corporate handset.'));
  assets.push(makeIpPhone(ipp++, 'Yealink SIP-T33G', 'SL-STK-IPP01', null, 'In Stock', 'Pre-staged SIP backup handset.'));

  // 3 Faulty Assets
  assets.push(makePeripheral('KB', kb++, 'Keyboard', 'Logitech K380 Bluetooth', null, 'Faulty', 'Spacebar and E key intermittent — queued for RMA.'));
  assets.push(makePeripheral('UPS', ups++, 'UPS', 'Eaton 5E 850VA', null, 'Faulty', 'Battery fails load test (<2 min runtime).'));
  assets.push(makePeripheral('HDP', hdp++, 'Headphone', 'Logitech H390 USB', null, 'Faulty', 'Left earcup crackling — awaiting replacement.'));

  return assets;
}

export const INITIAL_ASSETS = buildInitialAssets();

export const INITIAL_ASSIGNMENT_LOGS = [
  { logId: 'LOG-001', tagId: 'DTPL-001', holderId: 'HLD-001', holderName: 'Aarav Mehta', department: 'MD / Founder Office', action: 'Assigned', timestamp: '2026-08-12T09:15:00.000Z', notes: 'Executive MacBook Pro issued for Founder Office.' },
  { logId: 'LOG-002', tagId: 'DTPL-002', holderId: 'HLD-002', holderName: 'Priya Deshmukh', department: 'COO', action: 'Assigned', timestamp: '2026-08-15T10:30:00.000Z', notes: 'COO laptop issued with USB-C dock.' },
  { logId: 'LOG-003', tagId: 'DTPL-003', holderId: 'HLD-003', holderName: 'Vikram Nair', department: 'IT Support & DevOps', action: 'Assigned', timestamp: '2026-09-01T11:00:00.000Z', notes: 'Primary DevOps workstation deployed.' },
  { logId: 'LOG-004', tagId: 'UPS-002', holderId: 'HLD-003', holderName: 'Vikram Nair', department: 'IT Support & DevOps', action: 'Assigned', timestamp: '2026-09-10T14:20:00.000Z', notes: 'Added secondary bench UPS for staging rack.' },
  { logId: 'LOG-005', tagId: 'DTPL-004', holderId: 'HLD-003', holderName: 'Vikram Nair', department: 'IT Support & DevOps', action: 'Assigned', timestamp: '2026-09-18T09:45:00.000Z', notes: 'Issued on-call response laptop.' },
  { logId: 'LOG-006', tagId: 'DTPL-014', holderId: 'HLD-013', holderName: 'Rohan Kulkarni', department: 'IT Development', action: 'Assigned', timestamp: '2026-09-25T13:10:00.000Z', notes: 'Primary dev laptop issued.' },
  { logId: 'LOG-007', tagId: 'DTPL-015', holderId: 'HLD-013', holderName: 'Rohan Kulkarni', department: 'IT Development', action: 'Reassigned', timestamp: '2026-10-02T16:00:00.000Z', notes: 'Assigned secondary Linux QA laptop.' },
  { logId: 'LOG-008', tagId: 'MAC-002', holderId: 'HLD-014', holderName: 'Aditi Menon', department: 'IT Development', action: 'Assigned', timestamp: '2026-10-09T10:25:00.000Z', notes: 'Dedicated iOS build Mac Mini.' },
  { logId: 'LOG-009', tagId: 'IPP-001', holderId: 'HLD-040', holderName: 'Meera Krishnan', department: 'Travel - FlightDaddy', action: 'Assigned', timestamp: '2026-10-16T09:30:00.000Z', notes: 'FlightDaddy VLAN Ext. 201 configured.' },
  { logId: 'LOG-010', tagId: 'IPP-002', holderId: 'HLD-040', holderName: 'Meera Krishnan', department: 'Travel - FlightDaddy', action: 'Assigned', timestamp: '2026-10-18T11:15:00.000Z', notes: 'Escalation desk line Ext. 209 added.' },
  { logId: 'LOG-011', tagId: 'IPP-007', holderId: 'HLD-045', holderName: 'Siddharth Rao', department: 'Travel - Millwoods Travel', action: 'Assigned', timestamp: '2026-10-25T10:40:00.000Z', notes: 'Millwoods booking line Ext. 301 configured.' },
  { logId: 'LOG-012', tagId: 'IPP-012', holderId: 'HLD-050', holderName: 'Pooja Sharma', department: 'Ticketing Support', action: 'Assigned', timestamp: '2026-11-02T09:20:00.000Z', notes: 'Ticketing Support queue line Ext. 401.' },
  { logId: 'LOG-013', tagId: 'MAC-003', holderId: 'HLD-055', holderName: 'Main Conference Room', department: 'Conference Room', action: 'Assigned', timestamp: '2026-11-08T14:00:00.000Z', notes: 'Conference room Zoom/Meet host node installed.' },
  { logId: 'LOG-014', tagId: 'M-013', holderId: 'HLD-037', holderName: 'Deepak Joshi', department: 'Logistics', action: 'Assigned', timestamp: '2026-11-15T12:05:00.000Z', notes: 'Issued field handset for CL logistics team.' },
  { logId: 'LOG-015', tagId: 'IPP-013', holderId: 'HLD-055', holderName: 'Main Conference Room', department: 'Conference Room', action: 'Assigned', timestamp: '2026-11-22T15:30:00.000Z', notes: 'Polycom speakerphone bridge Ext. 100 active.' },
  { logId: 'LOG-016', tagId: 'DTPL-063', holderId: null, holderName: 'IT Inventory', department: 'IT Support & DevOps', action: 'Added', timestamp: '2026-12-01T10:00:00.000Z', notes: 'Backup ThinkPad laptop added to IT store.' },
  { logId: 'LOG-017', tagId: 'UPS-019', holderId: 'HLD-038', holderName: 'Ravi Thakur', department: 'Logistics', action: 'Returned', timestamp: '2026-12-08T16:45:00.000Z', notes: 'Returned faulty Eaton UPS after load test failure.' },
  { logId: 'LOG-018', tagId: 'KB-037', holderId: 'HLD-020', holderName: 'Tanya Khanna', department: 'SEO & Marketing', action: 'Returned', timestamp: '2026-12-14T11:30:00.000Z', notes: 'Flagged Faulty — intermittent spacebar key.' },
  { logId: 'LOG-019', tagId: 'HDP-017', holderId: 'HLD-052', holderName: 'Vivek Dubey', department: 'Ticketing Support', action: 'Returned', timestamp: '2026-12-19T14:50:00.000Z', notes: 'Left earcup crackling; replaced from backup stock.' },
  { logId: 'LOG-020', tagId: 'IPP-014', holderId: null, holderName: 'IT Inventory', department: 'IT Support & DevOps', action: 'Added', timestamp: '2026-12-23T09:10:00.000Z', notes: 'Pre-staged backup Yealink SIP handset added to stock.' },
];

export const getSeedState = () => ({
  assets: INITIAL_ASSETS.map((asset) => ({ ...asset })),
  holders: INITIAL_HOLDERS.map((holder) => ({ ...holder })),
  assignmentLogs: INITIAL_ASSIGNMENT_LOGS.map((log) => ({ ...log })),
});
