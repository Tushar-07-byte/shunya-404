// The register follows the incident in order. Each entry also stands on its own.
export const TRANSMISSIONS = Object.freeze([
  {
    id: 'SH404-01', title: 'The Counterfoil', titleHi: 'टिकट का बचा हुआ हिस्सा',
    timestamp: '03:41 AM', category: 'station-register',
    message: 'The first ticket came back with its destination punched clean through. I could still read the passenger’s name. In the register, I gave her name a line of its own.',
    messageHi: 'पहला टिकट लौटा तो जहाँ मंज़िल का नाम था, वहाँ काग़ज़ में आर-पार छेद था। यात्री का नाम अब भी पढ़ा जा सकता था। मैंने रजिस्टर में उसके नाम के लिए एक अलग पंक्ति रखी।',
    clue: 'A round hole through both copies of the ticket.',
    clueHi: 'टिकट की दोनों प्रतियों में एक ही जगह गोल छेद।',
  },
  {
    id: 'SH404-02', title: 'The Blue Tin', titleHi: 'नीला डिब्बा',
    timestamp: '03:44 AM', category: 'lost-passenger',
    message: 'Leela left a blue tiffin on the bench. Her mother had tied the handle with red thread so she could pick it out in a luggage rack. I’ve set it at the end of the bench, where Leela’s hand would reach first.',
    messageHi: 'लीला अपना नीला टिफ़िन बेंच पर छोड़ गई। उसकी माँ ने हत्थे पर लाल धागा बाँधा था, ताकि सामान रखने की रैक में वह उसे पहचान ले। मैंने डिब्बा बेंच के उस सिरे पर रख दिया है जहाँ लीला का हाथ सबसे पहले जाएगा।',
    clue: 'The handle rattles. The red thread keeps it from coming loose.',
    clueHi: 'हत्था खड़कता है। लाल धागे ने उसे थाम रखा है।',
  },
  {
    id: 'SH404-03', title: 'Brake Van', titleHi: 'गार्ड का डिब्बा',
    timestamp: '03:47 AM', category: 'abandoned-train',
    message: 'A brake van stood on the siding with its tail lamp lit. The yard book put it at Palash Bend. I rang the guard there to settle the paperwork. The bell sounded from inside the van.',
    messageHi: 'एक गार्ड का डिब्बा पटरी की बगल वाली लाइन पर खड़ा था। उसकी पिछली बत्ती जल रही थी। यार्ड की बही में वह पलाश मोड़ पर दर्ज था। हिसाब मिलाने के लिए मैंने वहाँ के गार्ड को घंटी दी। आवाज़ इसी डिब्बे के अंदर से आई।',
  },
  {
    id: 'SH404-04', title: 'Stamp Returned', titleHi: 'लौटी हुई मुहर',
    timestamp: '03:50 AM', category: 'erased-destination',
    message: 'Head office sent back our PALASH BEND stamp in a cloth bag. The note said the station had never opened. I turned the stamp over. The handle was worn to the shape of someone’s thumb.',
    messageHi: 'मुख्यालय ने पलाश मोड़ की मुहर कपड़े की थैली में लौटा दी। पर्ची पर लिखा था कि वह स्टेशन कभी खुला ही नहीं। मैंने मुहर पलटी। उसका हत्था घिसकर किसी के अँगूठे के आकार का हो गया था।',
  },
  {
    id: 'SH404-05', title: 'The Missing Call Sign', titleHi: 'गायब पहचान-संकेत',
    timestamp: '03:53 AM', category: 'broken-signal',
    message: 'Emergency wire. A train says it has reached the end of the line and its doors won’t open. The operator leaves a space for the destination on every repeat. I can hear him waiting for me to fill it.',
    messageHi: 'आपात तार। एक गाड़ी से ख़बर है कि पटरी ख़त्म हो गई है और दरवाज़े नहीं खुल रहे। हर बार तार देने वाला मंज़िल के लिए जगह छोड़ देता है। उस ख़ामोशी में लगता है जैसे वह मुझसे नाम सुनने का इंतज़ार कर रहा हो।',
    clue: 'The gap is the same length on every paper strip.',
    clueHi: 'काग़ज़ की हर पट्टी पर एक बराबर लंबा खाली हिस्सा।',
  },
  {
    id: 'SH404-06', title: 'Set Down Only', titleHi: 'केवल उतरने के लिए',
    timestamp: '03:56 AM', category: 'abandoned-train',
    message: 'The train rolled past the signal box. In each window somebody had wiped one clear circle in the mist. I chalked SET DOWN ONLY on the platform board and carried the boarding steps to the first door.',
    messageHi: 'गाड़ी सिग्नल केबिन के आगे से गुज़री। हर खिड़की की भाप में किसी ने पोंछकर एक गोला साफ़ किया था। मैंने प्लेटफ़ॉर्म के बोर्ड पर चॉक से लिखा, “केवल उतरने के लिए”, और सीढ़ी पहले दरवाज़े तक ले गया।',
  },
  {
    id: 'SH404-07', title: 'The Address Column', titleHi: 'पते का खाना',
    timestamp: '03:58 AM', category: 'station-register',
    message: 'Another address came down the telegraph, starting with a slash. I copied it into the destination column, slash and all. If a lost address comes through here again, someone ought to know it has been looked for.',
    messageHi: 'तार पर एक और पता आया। उसके शुरू में तिरछी लकीर थी। मैंने उसे मंज़िल के खाने में लकीर समेत उतार लिया। अगर कोई खोया हुआ पता फिर यहाँ आए, तो किसी को मालूम होना चाहिए कि उसे पहले भी ढूँढ़ा गया था।',
    clue: 'At the top of the destination column, a single slash stands on its own.',
    clueHi: 'मंज़िल के खाने के ऊपर अकेली एक तिरछी लकीर बनी है।',
  },
  {
    id: 'SH404-08', title: 'The Road Side', titleHi: 'सड़क की ओर',
    timestamp: '04:00 AM', category: 'lost-passenger',
    message: 'Leela climbed down first. She took the tiffin without looking and asked which side her mother would wait on. I told her to go out by the road. Then I went ahead to light the steps.',
    messageHi: 'लीला सबसे पहले उतरी। उसने बिना देखे टिफ़िन उठा लिया और पूछा कि उसकी माँ किस तरफ़ इंतज़ार करेगी। मैंने उसे सड़क की ओर वाले फाटक से जाने को कहा। फिर सीढ़ियों पर बत्ती जलाने के लिए आगे चला गया।',
  },
  {
    id: 'SH404-09', title: 'Replacement Timetable', titleHi: 'नई समय-सारिणी',
    timestamp: '04:02 AM', category: 'erased-destination',
    message: 'The new timetable had a blank where Palash Bend belonged. While I was pinning it up, the blank spread into our row. I took the old timetable down for the names on the back. People had written down who was coming to meet them.',
    messageHi: 'नई समय-सारिणी में पलाश मोड़ की जगह खाली थी। मैं उसे टाँग ही रहा था कि खाली जगह हमारी पंक्ति तक फैल गई। मैंने पुरानी समय-सारिणी उतार ली। यात्री उसकी पीठ पर लिख गए थे कि उन्हें लेने कौन आने वाला है।',
    clue: 'Two drawing pins still hold a narrow strip of blank paper.',
    clueHi: 'दो पिनों के नीचे अब भी कोरे काग़ज़ की एक पतली पट्टी दबी है।',
  },
  {
    id: 'SH404-10', title: 'Call Back', titleHi: 'जवाबी तार',
    timestamp: '04:04 AM', category: 'broken-signal',
    message: 'The emergency wire sent back our own call sign, SH-404. Every clock here stopped at 04:04. I made one call to the next cabin. The man on duty asked which station I was calling from. We had worked the same shift for eleven years.',
    messageHi: 'आपात तार पर हमारा ही पहचान-संकेत लौटा, SH-404। यहाँ की हर घड़ी 04:04 पर रुक गई। मैंने अगले केबिन में फ़ोन किया। ड्यूटी पर बैठे आदमी ने पूछा कि मैं किस स्टेशन से बोल रहा हूँ। ग्यारह साल से हमारी पाली एक ही थी।',
  },
  {
    id: 'SH404-11', title: 'Lamp at the Gate', titleHi: 'फाटक पर बत्ती',
    timestamp: '04:04 AM', category: 'final-farewell',
    message: 'Leave the station lamp facing the road. Anyone coming off the platform will see the gate before they see my office. Let them go straight out. I can finish the entries myself.',
    messageHi: 'स्टेशन की बत्ती सड़क की ओर कर दो। प्लेटफ़ॉर्म से उतरने वाले को मेरा दफ़्तर दिखने से पहले फाटक दिख जाएगा। उन्हें सीधे जाने दो। बही का काम मैं ख़ुद पूरा कर लूँगा।',
  },
  {
    id: 'SH404-12', title: 'Handover', titleHi: 'पाली का आख़िरी लेखा',
    timestamp: '04:04 AM', category: 'final-farewell',
    message: 'Devendra Rao, station master, SHUNYA. The clock is no use to the next shift. The telegraph still brings in addresses. When one is yours, the road gate marked Home is open. I’ll mark you out from here.',
    messageHi: 'देवेंद्र राव, स्टेशन मास्टर, शून्य। अगली पाली के लिए अब घड़ी किसी काम की नहीं। तार पर अब भी पते आ रहे हैं। उनमें अपना पता मिले तो सड़क की तरफ़ “घर” लिखा फाटक खुला है। मैं यहीं दर्ज कर दूँगा कि आप रवाना हो गए।',
  },
].map(Object.freeze));

export const PLATFORM_ZERO = Object.freeze({
  id: 'SH404-ZERO', title: 'Platform Zero', titleHi: 'प्लेटफ़ॉर्म शून्य',
  timestamp: '04:04 AM', category: 'station-register',
  message: 'The printer read the zero in the last column as a platform number. It was the count still waiting after Leela and the others reached the road. Leave the lamp on. Another address is coming in.',
  messageHi: 'छापने वाले ने आख़िरी खाने के शून्य को प्लेटफ़ॉर्म का नंबर समझ लिया था। वह तो लीला और बाकी लोगों के सड़क तक पहुँच जाने के बाद यहाँ इंतज़ार कर रहे यात्रियों की गिनती थी। बत्ती जलती रहने दो। एक और पता आ रहा है।',
  clue: 'On the carbon copy, the last column is headed STILL WAITING.',
  clueHi: 'कार्बन प्रति में आख़िरी खाने का शीर्षक है, “अब भी इंतज़ार में”।',
});

export function selectTransmission(pathname) {
  const path = typeof pathname === 'string' ? pathname : '/';
  let hash = 2166136261;
  for (let index = 0; index < path.length; index += 1) {
    hash = Math.imul(hash ^ path.charCodeAt(index), 16777619);
  }
  return TRANSMISSIONS[(hash >>> 0) % TRANSMISSIONS.length];
}
