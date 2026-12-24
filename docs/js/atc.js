/* The ATC tab: a guide to talking to air traffic control, written from the FAA's
   Aeronautical Information Manual (AIM).

   In any text: **bold**, and {4-2-3} becomes a link to that AIM paragraph.
   A chapter is a list of blocks:
     'text'                    a paragraph
     { h }                     a heading
     { ul } / { ol }           a list, a numbered list
     { fig, cap, key }         a picture (svg:... or faa:...); key says what its numbers mean
     { call }                  one call taken apart: [what this part says, the words]
     { talk, t, aim }          a conversation: [who, words, label]. 'me' is the pilot, '' a stage note,
                               'ok' and 'no' a verdict. aim: quoted from that AIM paragraph
     { rows, head, big, note } a table; big sets its first column in large type, note shows it as a notepad
     { tip } / { warn }        a box
     { abc } / { lights } / { words }   the alphabet, the light signals, the phrasebook
   ref adds AIM links under a block.
   Lakeside, Summit, Metro and Cedar Creek are made-up places. Any call without aim is ours,
   put together from the AIM's formats and the phrases in the controllers' handbook (JO 7110.65). */
window.PPF_ATC = {
  edition: 'AIM effective December 24, 2026',
  aim: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/',
  pcg: 'https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/',
  // titles of the AIM paragraphs the guide cites
  p: {
    '2-1-8': 'Pilot Control of Airport Lighting', '2-3-5': 'Holding Position Markings', '3-2-2': 'Class A Airspace',
    '3-2-3': 'Class B Airspace', '3-2-4': 'Class C Airspace', '3-2-5': 'Class D Airspace', '3-2-6': 'Class E Airspace',
    '3-3-1': 'Class G Airspace', '4-1-1': 'Air Route Traffic Control Centers', '4-1-2': 'Control Towers',
    '4-1-3': 'Flight Service Stations', '4-1-8': 'Approach Control Service for VFR Arriving Aircraft',
    '4-1-9': 'Traffic Advisory Practices at Airports Without Operating Control Towers',
    '4-1-11': 'Designated UNICOM/MULTICOM Frequencies', '4-1-13': 'Automatic Terminal Information Service (ATIS)',
    '4-1-15': 'Radar Traffic Information Service', '4-1-16': 'Safety Alert', '4-1-17': 'Radar Assistance to VFR Aircraft',
    '4-1-18': 'Radar Services for VFR Aircraft', '4-1-20': 'Transponder and ADS-B Out Operation',
    '4-2-1': 'Radio Communications Phraseology and Techniques', '4-2-2': 'Radio Technique', '4-2-3': 'Contact Procedures',
    '4-2-4': 'Aircraft Call Signs', '4-2-6': 'Ground Station Call Signs', '4-2-7': 'Phonetic Alphabet', '4-2-8': 'Figures',
    '4-2-9': 'Altitudes and Flight Levels', '4-2-10': 'Directions', '4-2-11': 'Speeds', '4-2-12': 'Time',
    '4-2-13': 'Communications with Tower when Aircraft Transmitter or Receiver or Both are Inoperative',
    '4-2-14': 'Communications for VFR Flights', '4-3-2': 'Airports with an Operating Control Tower',
    '4-3-5': 'Unexpected Maneuvers in the Airport Traffic Pattern', '4-3-10': 'Intersection Takeoffs',
    '4-3-11': 'Pilot Responsibilities When Conducting Land and Hold Short Operations (LAHSO)',
    '4-3-13': 'Traffic Control Light Signals', '4-3-14': 'Communications (Ground and Tower frequencies)',
    '4-3-18': 'Taxiing', '4-3-21': 'Exiting the Runway After Landing', '4-3-23': 'Option Approach', '4-4-1': 'Clearance',
    '4-4-6': 'Special VFR Clearances', '4-4-7': 'Pilot Responsibility upon Clearance Issuance',
    '4-4-13': 'Runway Separation', '4-4-14': 'Visual Separation', '5-1-5': 'Flight Plan, VFR Flights',
    '5-1-14': 'Closing VFR/DVFR Flight Plans', '5-2-5': 'Line Up and Wait (LUAW)', '5-2-8': 'Departure Control',
    '5-5-2': 'Air Traffic Clearance', '5-5-6': 'Vectors', '5-5-10': 'Traffic Advisories (Traffic Information)',
    '5-5-15': 'Minimum Fuel Advisory', '5-6-13': 'Interception Procedures', '5-6-14': 'Interception Signals',
    '6-1-1': 'Pilot Responsibility and Authority', '6-1-2': 'Emergency Condition: Request Assistance Immediately',
    '6-2-1': 'Radar Service for VFR Aircraft in Difficulty', '6-2-2': 'Transponder Emergency Operation',
    '6-3-1': 'Distress and Urgency Communications', '6-3-2': 'Obtaining Emergency Assistance',
    '6-3-4': 'Special Emergency (Air Piracy)', '6-4-1': 'Two-way Radio Communications Failure',
    '6-4-2': 'Transponder Operation During Two-way Communications Failure', '6-4-3': 'Reestablishing Radio Contact',
    '7-1-10': 'Weather Observing Programs', '7-1-12': 'ATC Inflight Weather Avoidance Assistance',
    '7-1-18': 'Pilot Weather Reports (PIREPs)',
  },
  quick: [['letters', 'Alphabet'], ['lostcomm', 'Light signals'], ['emergency', 'Emergency'], ['phrases', 'Phrasebook']],
  parts: [
    {
      t: 'The basics', ch: [
        {
          id: 'radio', t: 'How the radio works', d: 'Listen, think, press, pause, talk', b: [
            'Everyone on a frequency hears everyone else, and only one person can talk at a time. If two people press the button together, nobody understands either of them. So good radio work is mostly listening. {4-2-2}',
            {
              fig: 'svg:radio', cap: 'A typical airplane radio. Yours may look different, but it has the same parts.', key: [
                'The frequency you are using now.',
                'The next frequency, set up and waiting.',
                'The swap button. It makes the standby frequency the active one.',
                'Volume.',
                'Tuning knobs. They change the standby frequency.'],
            },
            { h: 'Five steps for every call' },
            {
              ol: [
                '**Listen.** Often the answer is already on the ATIS or on the frequency. After you change frequency, pause and make sure nobody is talking.',
                '**Think.** Know what you want to say before you press the button. If it is long, write it down.',
                '**Press, pause, speak.** Hold the microphone very close to your lips. Wait a moment after you press the button, or your first word gets cut off.',
                '**Talk normally.** Use your everyday speaking voice and keep it short.',
                '**Let go and wait.** Give the controller a few seconds before you call again. They may be writing, or talking to someone on another frequency.'],
              ref: ['4-2-2'],
            },
            { tip: "The AIM says the most important thing is understanding. When the standard words don't fit, use plain English: “use whatever words are necessary to get your message across.” {4-2-1}" },
            { h: 'When nobody answers' },
            {
              ul: [
                'Check the volume, then the frequency.',
                "Check that your microphone button isn't stuck down. A stuck mike blocks the frequency for everyone.",
                'You may be too low or too far away. These radios work in a straight line, so climbing gives you more range.'],
              ref: ['4-2-2'],
            },
            { fig: 'svg:sight', cap: 'The two antennas need a clear line between them.', key: ['High enough: the tower hears you.', 'Too low: the hill is in the way.'] },
          ],
        },
        {
          id: 'who', t: 'Who you talk to', d: 'Ground, Tower, Approach, Center, Radio', b: [
            'You talk to a different controller at each stage of a flight. Each one is called by its place and its job, such as “Augusta Tower” or “Miami Ground”. {4-2-6}',
            {
              fig: 'svg:flight', cap: 'A flight between two airports with control towers. Many VFR flights use only some of these.', key: [
                '**ATIS** is a recording with the weather and the runway in use. Listen before you call anyone. {4-1-13}',
                '**Ground** guides you on the taxiways. {4-3-14}',
                '**Tower** controls the runways and the air close to the airport. {4-1-2}',
                '**Departure** is radar control on your way out. {5-2-8}',
                '**Center** covers the long stretch in between. It is mainly for IFR flights, and helps VFR flights when it has time. {4-1-1}',
                '**Approach** is radar control on your way in. {4-1-8}',
                '**Tower** again, for the traffic pattern and landing.',
                '**Ground** again, once you are off the runway.'],
            },
            { h: 'Three more names to know' },
            {
              ul: [
                '**Clearance Delivery** gives clearances before you taxi. It is mainly for IFR flights. You also call it before a VFR departure from a Class B airport. {3-2-3}',
                '**Radio** is Flight Service: weather, flight plans, and help when you are lost. You call it by its place, as in “Chicago Radio”. {4-1-3}',
                '**UNICOM** is a private station at the airport, often at the fuel desk. It can tell you the wind and the recommended runway, but it is not ATC. {4-1-9}'],
            },
            { h: 'Finding the frequencies' },
            {
              fig: 'svg:datakey', cap: 'What a sectional chart prints beside an airport with a tower.', key: [
                'Control tower (CT).',
                'A star means the tower is open only part of the day.',
                'The C in a circle marks the CTAF, the frequency to use when the tower is closed.',
                'ATIS.',
                'UNICOM. The numbers before it are the elevation, the lights, and the longest runway in hundreds of feet.'],
            },
            'The Chart Supplement has the rest, such as Ground, Approach and Clearance Delivery. Write every frequency down in order before you fly.',
            { h: 'When you are told to change' },
            {
              t: 'Tower hands you to Departure', talk: [
                ['Lakeside Tower', 'Cessna Six Zero Foxtrot, contact Summit Departure, one two four point six.'],
                ['me', 'One two four point six, Cessna Six Zero Foxtrot.']],
            },
            "Answer first, then change right away. If you switch without a word, the controller can't tell whether you heard. {4-2-3}",
            {
              head: ['You hear', 'What to do'], rows: [
                ['Contact', 'Switch, then call them.'],
                ['Monitor', "Switch and listen. Don't call; they will call you."],
                ['Change to my frequency', 'Same controller, new frequency. A short call is enough. {4-2-3}']],
            },
          ],
        },
        {
          id: 'letters', t: 'Letters, numbers and time', d: 'Alfa to Zulu, niner, headings, Zulu time', b: [
            'Many letters sound alike on the radio, so each one has its own word. Use these words for your call sign, and whenever you spell something. {4-2-7}',
            {
              abc: [
                ['A', 'Alfa', 'AL-FAH'], ['B', 'Bravo', 'BRAH-VOH'], ['C', 'Charlie', 'CHAR-LEE'], ['D', 'Delta', 'DELL-TAH'],
                ['E', 'Echo', 'ECK-OH'], ['F', 'Foxtrot', 'FOKS-TROT'], ['G', 'Golf', 'GOLF'], ['H', 'Hotel', 'HOH-TEL'],
                ['I', 'India', 'IN-DEE-AH'], ['J', 'Juliett', 'JEW-LEE-ETT'], ['K', 'Kilo', 'KEY-LOH'], ['L', 'Lima', 'LEE-MAH'],
                ['M', 'Mike', 'MIKE'], ['N', 'November', 'NO-VEM-BER'], ['O', 'Oscar', 'OSS-CAH'], ['P', 'Papa', 'PAH-PAH'],
                ['Q', 'Quebec', 'KEH-BECK'], ['R', 'Romeo', 'ROW-ME-OH'], ['S', 'Sierra', 'SEE-AIR-RAH'], ['T', 'Tango', 'TANG-GO'],
                ['U', 'Uniform', 'YOU-NEE-FORM'], ['V', 'Victor', 'VIK-TAH'], ['W', 'Whiskey', 'WISS-KEY'], ['X', 'Xray', 'ECKS-RAY'],
                ['Y', 'Yankee', 'YANG-KEY'], ['Z', 'Zulu', 'ZOO-LOO']],
            },
            { h: 'The digits' },
            'Three, four, five and nine have their own sounds, so they are harder to mix up. {4-2-7}',
            {
              abc: [
                ['1', 'One', 'WUN'], ['2', 'Two', 'TOO'], ['3', 'Three', 'TREE'], ['4', 'Four', 'FOW-ER'], ['5', 'Five', 'FIFE'],
                ['6', 'Six', 'SIX'], ['7', 'Seven', 'SEV-EN'], ['8', 'Eight', 'AIT'], ['9', 'Nine', 'NIN-ER'], ['0', 'Zero', 'ZEE-RO']],
            },
            { h: 'Saying numbers' },
            {
              head: ['You see', 'You say'], rows: [
                ['4,500 feet', 'four thousand five hundred'],
                ['12,500 feet', 'one two thousand five hundred'],
                ['FL190', 'flight level one niner zero'],
                ['122.1', 'one two two point one'],
                ['Heading 100', 'heading one zero zero'],
                ['Wind 220°', 'wind two two zero'],
                ['190 knots', 'one niner zero knots'],
                ['Runway 23R', 'runway two three right'],
                ['Airway V12', 'Victor Twelve'],
                ['Code 2102', 'two one zero two']],
              ref: ['4-2-8', '4-2-9', '4-2-10', '4-2-11', '4-1-20'],
            },
            { tip: 'Headings, courses and winds are magnetic, always in three digits. If you mean true, say “true” after the number. {4-2-10}' },
            { h: 'Zulu time' },
            'ATC uses one clock everywhere: Coordinated Universal Time, or Zulu. Times have four digits on a 24-hour clock. To get Zulu, add this to your local standard time: {4-2-12}',
            { rows: [['Eastern', '+ 5 hours'], ['Central', '+ 6 hours'], ['Mountain', '+ 7 hours'], ['Pacific', '+ 8 hours'], ['Alaska', '+ 9 hours'], ['Hawaii', '+ 10 hours']] },
            'In daylight time, add one hour less. Example: 2:30 PM Pacific standard time is 1430. Add 8 hours and you get 2230 Zulu, “two two three zero Zulu”.',
            { fig: 'faa:16-5', cap: 'The four time zones of the lower 48 states.' },
          ],
        },
        {
          id: 'callsign', t: 'Your call sign', d: 'What to say, and when it may be shorter', b: [
            { fig: 'svg:tail', cap: 'This is Cessna Three One Six Zero Foxtrot.' },
            'Say the maker, model or type of your airplane, then the numbers and letters painted on it. When you name the airplane, leave out the N. {4-2-4}',
            {
              head: ['When', 'You are'], rows: [
                ['First call', 'Cessna Three One Six Zero Foxtrot'],
                ['After ATC shortens it', 'Cessna Six Zero Foxtrot']],
            },
            { h: 'Full or short?' },
            {
              ul: [
                'Use the full call sign on the first call to every controller.',
                'Only ATC starts the short form: the maker or type and the last three characters. After that, you may use it with that controller too.',
                "Don't shorten it at all when another airplane on the frequency sounds like yours."],
              ref: ['4-2-4'],
            },
            'Put your call sign in every call you make, at the start or at the end. {4-2-3}',
            { warn: "Not sure a clearance was for you? Don't act on it. Ask: “Verify clearance for Cessna Three One Six Zero Foxtrot.” {4-2-4}" },
            { h: 'Student pilots' },
            'Say “student pilot” on your first call to each controller. It tells them you may need extra help. {4-2-4}',
            { aim: '4-2-4', talk: [['me', 'Dayton tower, Fleetwing One Two Three Four, student pilot.']] },
            { h: 'Other call signs you will hear' },
            {
              head: ['You hear', 'It is'], rows: [
                ['United Twenty-Five Heavy', 'A very large airplane. Stay out of its wake. “Super” is larger still.'],
                ['Medevac One Two Three Golf', 'An air ambulance flight that gets priority.'],
                ['Breezy Six One Three Romeo Experimental', 'An experimental airplane. It drops the last word after the first call.']],
              ref: ['4-2-4'],
            },
          ],
        },
        {
          id: 'call', t: 'Making a call', d: 'Four parts, always in the same order', b: [
            'Nearly every first call has the same four parts in the same order. Learn them and you can call anyone. {4-2-3}',
            {
              call: [
                ['Who you are calling', 'Lakeside Ground,'],
                ['Who you are', 'Cessna Three One Six Zero Foxtrot,'],
                ['Where you are', 'south ramp with information Sierra,'],
                ['What you want', 'ready to taxi, V-F-R eastbound.']],
            },
            'On the ground, always say where you are on the airport. In the air, give your position and altitude. {4-2-3}',
            { h: "The AIM's own examples" },
            {
              aim: '4-2-3', talk: [
                ['me', 'New York Radio, Mooney Three One One Echo.', 'Calling Flight Service'],
                ['me', 'Columbia Ground, Cessna Three One Six Zero Foxtrot, south ramp, I-F-R Memphis.', 'Calling Ground'],
                ['me', 'Miami Center, Baron Five Six Three Hotel, request V-F-R traffic advisories.', 'Calling Center'],
                ['me', 'Atlanta Center, Duke Four One Romeo, request V-F-R traffic advisories, Twenty Northwest Rome, seven thousand five hundred, over.', 'Everything in one call']],
            },
            { h: 'All at once, or a short call first?' },
            "When you can hear the station well, put it all in one call: position, altitude, request and the ATIS letter. It saves time on the frequency. If your request is long, say who you are and what kind of request it is, then wait until they are ready to write. {4-2-3}",
            {
              t: 'A long request', talk: [
                ['me', 'Summit Approach, Cessna Three One Six Zero Foxtrot, V-F-R request.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, Summit Approach, go ahead.'],
                ['me', 'Cessna Three One Six Zero Foxtrot, one zero miles north of Lakeside, four thousand five hundred, request traffic advisories to Cedar Creek.']],
            },
            "Later calls can leave out the station's name, as long as nobody could misunderstand. {4-2-3}",
            { h: 'No answer?' },
            'Check your radio, then try again with a shorter call. {4-2-3}',
            { tip: 'New to this? Write the whole call down and read it out. {4-2-2}' },
          ],
        },
        {
          id: 'readback', t: 'Replies and readbacks', d: 'Roger, wilco, unable, and what to repeat', b: [
            'Answer every call that is meant for you, and put your call sign in the answer. Then the controller knows the right airplane heard it. {4-2-3} {4-4-7}',
            {
              head: ['You say', 'It means'], rows: [
                ['Roger', 'I got all of it. It is not a yes.'],
                ['Wilco', 'I got it and I will do it.'],
                ['Affirmative', 'Yes.'],
                ['Negative', 'No, or that is not correct.'],
                ['Unable', "I can't do that."],
                ['Say again', 'Please repeat that.'],
                ['Stand by', 'Wait. It is not a yes and not a no.']],
            },
            { h: 'Read back the parts that matter' },
            {
              fig: 'svg:readback', cap: 'A readback is a double check between you and the controller. {4-4-7}', key: [
                'The controller gives an instruction.',
                'You repeat the important part and add your call sign.',
                'The controller listens, and corrects you if something is wrong.'],
            },
            'Always read back:',
            {
              ul: [
                'the **runway**, with left, right or center if it has one',
                'every **hold short** instruction',
                '**line up and wait**, and any clearance to enter a runway',
                '**altitudes** and **headings**'],
              ref: ['4-3-18', '4-4-7'],
            },
            {
              t: 'A heading and an altitude', talk: [
                ['Summit Approach', 'Cessna Six Zero Foxtrot, turn left heading two one zero, descend and maintain three thousand.'],
                ['me', 'Left heading two one zero, descend and maintain three thousand, Cessna Six Zero Foxtrot.']],
            },
            { aim: '4-4-7', talk: [['me', 'November Five Charlie Tango, roger, cleared to land runway nine left.']] },
            { h: "When you didn't catch it" },
            {
              t: 'Asking for part of it again', talk: [
                ['Lakeside Ground', 'Cessna Six Zero Foxtrot, runway two seven, taxi via Bravo, Alpha, hold short of runway one eight.'],
                ['me', 'Say again all after Bravo, Cessna Six Zero Foxtrot.'],
                ['Lakeside Ground', 'Cessna Six Zero Foxtrot, taxi via Bravo, Alpha, hold short of runway one eight.']],
            },
            'If it was too fast, say “speak slower”. That is an official phrase too. Asking again is normal. Guessing is not. {5-5-2}',
            { warn: "You don't have to accept a clearance that won't work for you. Say “unable”. Accepting or refusing it is the pilot's job. {4-4-7}" },
          ],
        },
      ],
    },
    {
      t: 'Airports with a tower', ch: [
        {
          id: 'atis', t: 'ATIS: listen first', d: 'Weather and runway before you call', b: [
            'At busy airports a recording gives the weather, the runway in use and any warnings, over and over. It is called ATIS. Each new recording gets a new letter. {4-1-13}',
            { aim: '4-1-13', talk: [['Dulles ATIS', 'Dulles International information Sierra. One four zero zero zulu. Wind three five zero at eight. Visibility one zero. Ceiling four thousand five hundred broken. Temperature three four. Dew point two eight. Altimeter three zero one zero. ILS runway one right approach in use. Departing runway three zero. Advise on initial contact you have information sierra.']] },
            { h: 'Write it down' },
            {
              head: ['What', 'Your note'], note: 1, rows: [
                ['Letter', 'S'],
                ['Time', '1400Z'],
                ['Wind', '350 / 8'],
                ['Visibility', '10'],
                ['Clouds', '4,500 broken'],
                ['Temp / dew point', '34 / 28'],
                ['Altimeter', '30.10'],
                ['Runways', 'land 1R, depart 30']],
            },
            { h: 'Use it' },
            {
              ul: [
                'Listen before you call Ground on the way out, and before you call Approach or Tower on the way in.',
                'Say the letter on your first call. Then the controller can skip what the recording told you.',
                'No clouds or visibility on the recording, or only “the weather is better than 5000 and 5”? Then the ceiling is 5,000 feet or higher and the visibility is 5 miles or more.',
                "Don't say “have numbers” for the ATIS. It means you have only the wind, runway and altimeter setting."],
              ref: ['4-1-13'],
            },
            { t: 'Your first call', talk: [['me', 'Lakeside Ground, Cessna Three One Six Zero Foxtrot, south ramp with information Sierra, ready to taxi, V-F-R eastbound.']] },
            { tip: 'No ATIS at the airport? It may have an automated weather station (AWOS or ASOS) that broadcasts minute by minute. {7-1-10}' },
          ],
        },
        {
          id: 'taxi', t: 'Taxiing out', d: 'Ground, taxi routes, hold short', b: [
            'Call Ground before you move onto a taxiway. Say where you are on the airport, whether you fly VFR, and where you are going. {4-3-18}',
            {
              t: 'At the ramp', talk: [
                ['me', 'Lakeside Ground, Cessna Three One Six Zero Foxtrot, south ramp with information Sierra, ready to taxi, V-F-R eastbound.'],
                ['Lakeside Ground', 'Cessna Three One Six Zero Foxtrot, Lakeside Ground, runway two seven, taxi via Bravo, Alpha, hold short of runway one eight.'],
                ['me', 'Runway two seven via Bravo, Alpha, hold short of runway one eight, Cessna Three One Six Zero Foxtrot.']],
            },
            {
              fig: 'svg:taxi', cap: 'That route on the airport diagram. Lakeside is a made-up airport.', key: [
                'Call Ground from the ramp.',
                'Stop at the hold line for runway 18-36. You need a clearance to cross it.',
                'Stop at the hold line for runway 27, and call Tower when you are ready.'],
            },
            {
              t: 'At runway 18-36', talk: [
                ['Lakeside Ground', 'Cessna Six Zero Foxtrot, cross runway one eight at Alpha.'],
                ['me', 'Cross runway one eight at Alpha, Cessna Six Zero Foxtrot.']],
            },
            { h: 'Rules for every taxi' },
            {
              ul: [
                'Every runway crossing needs its own clearance.',
                '“Runway two seven, taxi via Alpha” takes you **to** runway 27. It does not let you onto it.',
                'ATC never says “cleared” for taxiing.',
                'Read back the runway, every hold short, and any clearance to enter a runway.',
                "Not sure? Stop and ask before you go on."],
              ref: ['4-3-18'],
            },
            { fig: 'svg:markings t=hold', cap: 'The hold line in front of a runway. Stop before the solid lines, with no part of the airplane over them. {2-3-5}' },
            { h: "When you don't know the airport" },
            'Say “unfamiliar, request progressive taxi”. The controller then guides you step by step. {4-3-18}',
            {
              aim: '4-3-18', talk: [
                ['me', 'Washington ground, Beechcraft One Three One Five Niner at hangar eight, ready to taxi, I-F-R to Chicago.'],
                ['Washington Ground', 'Beechcraft one three one five niner, Washington ground, runway two seven, taxi via taxiways Charlie and Delta, hold short of runway three three left.'],
                ['me', 'Beechcraft One Three One Five Niner, runway two seven, hold short of runway three three left.']],
            },
          ],
        },
        {
          id: 'takeoff', t: 'Takeoff and leaving', d: 'Line up and wait, cleared for takeoff', b: [
            'Stay on Ground while you taxi and do your run-up. When you are ready to go, change to Tower. {4-3-14}',
            {
              t: 'Ready at runway 27', talk: [
                ['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, holding short of runway two seven at Alpha, ready for departure, V-F-R eastbound.'],
                ['Lakeside Tower', 'Cessna Three One Six Zero Foxtrot, Lakeside Tower, runway two seven, cleared for takeoff.'],
                ['me', 'Runway two seven, cleared for takeoff, Cessna Three One Six Zero Foxtrot.']],
            },
            { fig: 'svg:takeoff', cap: 'Three instructions, and where each one puts you.' },
            {
              ul: [
                '**Hold short:** stay behind the hold line.',
                "**Line up and wait:** taxi onto the runway, line up, and stop. You may not take off yet.",
                '**Cleared for takeoff:** go.'],
              ref: ['5-2-5'],
            },
            { h: 'Line up and wait' },
            'Look for airplanes on final before you roll onto the runway. Then wait for the words “cleared for takeoff”. The FAA found that many pilots read back “line up and wait” correctly and took off anyway. If you wait longer than seems reasonable, speak up. {5-2-5}',
            {
              aim: '5-2-5', talk: [
                ['Tower', 'Cessna 234AR, Runway 24L, line up and wait. Traffic a Boeing 737, six mile final.'],
                ['me', 'Cessna 234AR holding in position Runway 24L.', 'After a long wait']],
            },
            { h: 'Other things you may hear' },
            {
              head: ['You hear', 'What to do'], rows: [
                ['Cleared for immediate takeoff', 'Traffic is close. Go right away, or say “unable”. {4-4-13}'],
                ['Hold for wake turbulence', 'Wait for the wake of a larger airplane to fade, usually 3 minutes. {4-3-10}'],
                ['Cancel takeoff clearance', "Don't take off. Stay where you are and read it back."]],
            },
            'Taking off from an intersection? You may always ask for the full length instead, or ask how much runway is left from there. {4-3-10}',
            { h: 'Staying in the pattern' },
            {
              t: 'Practicing landings', talk: [
                ['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, holding short of runway two seven, ready for departure, request closed traffic.'],
                ['Lakeside Tower', 'Cessna Three One Six Zero Foxtrot, left closed traffic approved, runway two seven, cleared for takeoff.'],
                ['me', 'Left closed traffic, runway two seven, cleared for takeoff, Cessna Three One Six Zero Foxtrot.']],
            },
            { h: 'Leaving the area' },
            "Stay on the tower frequency until you are outside the airport's airspace, unless Tower sends you to someone else. Once you are outside, you don't have to ask before you change. {4-3-2}",
          ],
        },
        {
          id: 'landing', t: 'Arriving and landing', d: 'The first call to “cleared to land”', b: [
            "Listen to the ATIS, then call Tower about 15 miles out. Tower has to answer you before you enter the airport's airspace. {4-3-2} {3-2-5}",
            {
              t: 'Fifteen miles out', talk: [
                ['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, one five miles southwest, three thousand five hundred, inbound for landing with information Tango.'],
                ['Lakeside Tower', 'Cessna Three One Six Zero Foxtrot, Lakeside Tower, enter left downwind runway two seven, report midfield.'],
                ['me', 'Enter left downwind runway two seven, report midfield, Cessna Three One Six Zero Foxtrot.']],
            },
            { fig: 'faa:aim-4-3-1', cap: 'The parts of the traffic pattern.' },
            {
              fig: 'svg:arrive', cap: 'Five ways Tower may bring you in to runway 27.', key: [
                '**“Enter left downwind”**: fly alongside the runway, opposite to the landing direction. Then turn left, and left again.',
                '**“Enter left base”**: join where the pattern turns toward the runway.',
                '**“Make straight-in”**: line up with the runway from far out.',
                '**“Enter right base”**: like left base, but from the other side.',
                '**“Enter right downwind”**: the same as number 1, with right turns.'],
            },
            "If Tower doesn't say which way, turn left. {4-3-2}",
            { h: 'What you may hear in the pattern' },
            {
              head: ['You hear', 'What to do'], rows: [
                ['Number two, follow the Cherokee on two-mile final', 'Find it and say “traffic in sight” before you follow it. Say so at once if you lose it. {4-4-14}'],
                ['Extend downwind, tower will call your base', 'Keep going straight until Tower tells you to turn. {4-4-13}'],
                ['Make short approach', 'Turn in early and fly a short final.'],
                ['Make right three-sixty', 'Fly one full circle to the right. Never do this on your own without telling Tower. {4-3-5}'],
                ['Continue', 'Keep coming. You are not cleared to land yet.'],
                ['Go around', "Don't land. Climb over the runway to pattern altitude and join the pattern again."]],
            },
            { h: 'Cleared to land' },
            {
              t: 'On base', talk: [
                ['Lakeside Tower', 'Cessna Six Zero Foxtrot, runway two seven, cleared to land.'],
                ['me', 'Runway two seven, cleared to land, Cessna Six Zero Foxtrot.']],
            },
            { warn: "You need that clearance before you land. If you are on final and haven't heard it, ask. And never land on a runway with another airplane on it, even if you were cleared. {4-3-2} {5-2-5}" },
            { h: 'Practice landings' },
            {
              head: ['You ask for', 'You will'], rows: [
                ['Touch-and-go', 'Land and take off again without stopping.'],
                ['Stop-and-go', 'Land, stop on the runway, and take off from there.'],
                ['Low approach', 'Fly along the runway without touching it.'],
                ['The option', 'Do any of these, or a full stop. Ask as you enter downwind. {4-3-23}']],
            },
            { h: 'Land and hold short' },
            { fig: 'faa:aim-4-3-9', cap: 'One airplane lands and stops before the taxiway while another crosses.' },
            'Tower may clear you to land and stop before a crossing runway or taxiway. You may always decline, and student pilots should not take part. If you accept, read all of it back with the words “hold short of”. {4-3-11}',
            {
              aim: '4-3-11', talk: [
                ['Tower', '(Aircraft ID) cleared to land runway six right, hold short of taxiway bravo for crossing traffic (type aircraft).'],
                ['me', '(Aircraft ID), wilco, cleared to land runway six right to hold short of taxiway bravo.']],
            },
          ],
        },
        {
          id: 'exit', t: 'Off the runway', d: 'Past the hold line, then Ground', b: [
            'Leave the runway at the first taxiway you can, or at the one Tower names. Keep rolling until the whole airplane is past the hold line. Then stop. {4-3-21}',
            { fig: 'svg:vacate', cap: 'Stop only when every part of the airplane is past the hold line.' },
            {
              t: 'After landing', talk: [
                ['Lakeside Tower', 'Cessna Six Zero Foxtrot, turn left at Alpha, contact Ground point niner.'],
                ['me', 'Left at Alpha, Ground point niner, Cessna Six Zero Foxtrot.'],
                ['', 'You stop past the hold line and change to 121.9.'],
                ['me', 'Lakeside Ground, Cessna Three One Six Zero Foxtrot, clear of runway two seven at Alpha, taxi to the south ramp.'],
                ['Lakeside Ground', 'Cessna Three One Six Zero Foxtrot, Lakeside Ground, taxi to the south ramp via Alpha, Bravo.'],
                ['me', 'South ramp via Alpha, Bravo, Cessna Three One Six Zero Foxtrot.']],
            },
            {
              ul: [
                '“Point niner” is short for 121.9. Most ground frequencies are between 121.6 and 121.9, so the controller may leave out the first part. {4-3-14}',
                'Stay on the tower frequency until Tower sends you to Ground. {4-3-14}',
                "Don't stop or turn around on the runway without permission, and don't turn onto another runway. {4-3-21}",
                'The clearance to parking does not let you cross a runway. {4-3-21}'],
            },
            {
              aim: '4-3-18', talk: [
                ['me', 'Orlando ground, Beechcraft One Four Two Six One clearing runway one eight left at taxiway bravo three, request clearance to Page.'],
                ['Orlando Ground', 'Beechcraft One Four Two Six One, Orlando ground, hold short of runway one eight right.'],
                ['me', 'Beechcraft One Four Two Six One, hold short of runway one eight right.']],
            },
          ],
        },
      ],
    },
    {
      t: 'Radar and airspace', ch: [
        {
          id: 'following', t: 'Flight following', d: 'Radar help and traffic by the clock', b: [
            'On a VFR flight you can ask a radar controller to watch your flight and point out other traffic. Pilots call it flight following. Controllers give it when they have time. {4-1-15}',
            {
              t: 'Asking for it', talk: [
                ['me', 'Summit Approach, Cessna Three One Six Zero Foxtrot, V-F-R request.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, Summit Approach, go ahead.'],
                ['me', 'Cessna Three One Six Zero Foxtrot, Cessna One Seventy-Two, five miles east of Lakeside, two thousand five hundred, climbing five thousand five hundred, V-F-R to Cedar Creek, request traffic advisories.'],
                ['Summit Approach', 'Cessna Six Zero Foxtrot, squawk four three two one.'],
                ['me', 'Squawk four three two one, Cessna Six Zero Foxtrot.'],
                ['Summit Approach', 'Cessna Six Zero Foxtrot, radar contact, seven miles east of Lakeside.'],
                ['me', 'Cessna Six Zero Foxtrot, roger.']],
            },
            { tip: 'You can also ask before takeoff. Tell Ground which way you are going and that you want radar traffic information. {4-1-18}' },
            { h: 'Your side of the deal' },
            {
              ul: [
                'Keep looking outside. Avoiding other traffic is still your job.',
                'Listen on that frequency the whole time.',
                'Tell the controller before you change your cruising altitude.',
                'Tell the controller before you leave the frequency. Then squawk 1200.',
                "If a heading would take you into cloud or break a rule, say so. ATC can't see the clouds. {4-1-17}"],
              ref: ['4-1-15'],
            },
            { h: 'Traffic by the clock' },
            "Traffic is given as if a clock lay flat over your airplane: 12 o'clock is straight ahead, 3 o'clock is off your right wing, 6 o'clock is behind you. {4-1-15}",
            { fig: 'svg:clock', cap: "Traffic at 2 o'clock: right of the nose, ahead of the wing." },
            {
              t: 'Traffic', talk: [
                ['Summit Approach', "Cessna Six Zero Foxtrot, traffic, two o'clock, three miles, southbound, altitude indicates four thousand five hundred."],
                ['me', 'Negative contact, Cessna Six Zero Foxtrot.'],
                ['', 'A few seconds later you see it.'],
                ['me', 'Traffic in sight, Cessna Six Zero Foxtrot.']],
            },
            "Can't find it and worried? Ask for a heading: “Request vector around traffic.” You only get one if you ask. {4-1-15} {5-5-10}",
            { fig: 'svg:clock drift=1', cap: "Radar shows your path over the ground, not where your nose points. In a wind from the left your nose points left of your path, so traffic called at 2 o'clock is really at 3 o'clock from your seat. {4-1-15}" },
            { h: 'Safety alerts' },
            { aim: '4-1-16', talk: [['Controller', 'Low altitude alert Cessna Three Four Juliett, check your altitude immediately.']] },
            'An alert means you are too close to the ground, an obstacle or another airplane. Act first, then answer. What you do about it is your decision. {4-1-16}',
            { h: 'Saying goodbye' },
            {
              t: 'Cedar Creek in sight', talk: [
                ['me', 'Summit Approach, Cessna Six Zero Foxtrot, Cedar Creek in sight, request frequency change.'],
                ['Summit Approach', 'Cessna Six Zero Foxtrot, radar service terminated, squawk V-F-R, change to advisory frequency approved.'],
                ['me', 'Squawk V-F-R, change to advisory approved, Cessna Six Zero Foxtrot.']],
            },
          ],
        },
        {
          id: 'transponder', t: 'The transponder', d: 'Squawk, ident, and codes to know', b: [
            'Your transponder tells radar who you are with a four-digit code, and how high you are. ATC calls the code your squawk. {4-1-20}',
            {
              fig: 'svg:xpdr', cap: 'A typical transponder.', key: [
                'The code you are sending.',
                'ALT mode sends your altitude too. Leave it there.',
                'IDENT makes you stand out on the radar screen. Press it only when ATC says “ident”.',
                'The VFR button sets 1200.'],
            },
            {
              head: ['Code', 'It means'], big: 1, rows: [
                ['1200', 'VFR, when ATC has not given you a code. {4-1-20}'],
                ['7500', 'Hijacking. {6-3-4}'],
                ['7600', 'Radio failure. {6-4-2}'],
                ['7700', 'Emergency. {6-2-2}']],
            },
            { warn: "When you change codes, don't pass through 7500, 7600 or 7700, not even for a second. It sets off alarms. Going from 2700 to 7200? Set 2200 first. And never set 7777, which is for military interceptors. {4-1-20}" },
            { h: 'What ATC says' },
            {
              head: ['You hear', 'What to do'], rows: [
                ['Squawk four three two one', 'Set 4321, with altitude on.'],
                ['Ident', 'Press IDENT once.'],
                ['Squawk standby', 'Switch to standby.'],
                ['Squawk altitude', 'Turn altitude reporting on.'],
                ['Stop altitude squawk', 'Turn altitude reporting off.'],
                ['Stop squawk', 'Stop sending altogether.'],
                ['Squawk V-F-R', 'Set 1200.'],
                ['Squawk mayday', 'Set 7700.']],
              ref: ['4-1-20'],
            },
            {
              t: 'A code and an ident', talk: [
                ['Summit Approach', 'Cessna Six Zero Foxtrot, squawk two one zero two and ident.'],
                ['me', 'Squawk two one zero two and ident, Cessna Six Zero Foxtrot.']],
            },
            { h: 'Good habits' },
            {
              ul: [
                'Turn the transponder and ADS-B Out on, with altitude, before you taxi. Leave them on until you park.',
                'On your first call to a radar controller, give your altitude to the nearest 100 feet. They use it to check what your transponder sends.'],
              ref: ['4-1-20'],
            },
          ],
        },
        {
          id: 'airspace', t: 'Class B, C and D', d: 'What has to be said before you enter', b: [
            { fig: 'faa:aim-3-2-1', cap: 'The airspace classes.' },
            'What has to happen on the radio before you enter depends on the class.',
            {
              head: ['Class', 'Before you enter'], big: 1, rows: [
                ['A', 'IFR only. {3-2-2}'],
                ['B', 'You must be **cleared** in. {3-2-3}'],
                ['C', 'ATC must answer you **with your call sign**. {3-2-4}'],
                ['D', 'The same as Class C. {3-2-5}'],
                ['E', 'No call needed when you fly VFR. {3-2-6}'],
                ['G', "No call needed. ATC doesn't control it. {3-3-1}"]],
            },
            'A few airports in Class E or G have a control tower too. Call it before you are 4 nautical miles away (14 CFR 91.126 and 91.127).',
            { h: 'Have you been answered?' },
            {
              t: 'Three answers to your first call', ref: ['3-2-4', '3-2-5'], talk: [
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, stand by.'],
                ['ok', 'They used your call sign. You may enter Class C or D.'],
                ['Summit Approach', 'Aircraft calling Summit Approach, stand by.'],
                ['no', 'No call sign, so no contact yet. Stay outside.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, remain outside Charlie airspace and stand by.'],
                ['no', 'They told you to stay outside. Wait for their next call.']],
            },
            { h: 'Class C' },
            'Call early enough that they answer before you reach the edge. Give your position, altitude, transponder code, destination and request. {3-2-4}',
            {
              t: 'Going to Summit', talk: [
                ['me', 'Summit Approach, Cessna Three One Six Zero Foxtrot, two zero miles west, four thousand five hundred, squawking one two zero zero, landing Summit with information Kilo.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, Summit Approach, squawk zero four one two.'],
                ['me', 'Squawk zero four one two, Cessna Three One Six Zero Foxtrot.']],
            },
            { h: 'Class B' },
            {
              t: 'Crossing Class B', talk: [
                ['me', 'Metro Approach, Cessna Three One Six Zero Foxtrot, one five miles south of Metro, four thousand five hundred, request clearance through Class Bravo, northbound.'],
                ['Metro Approach', 'Cessna Three One Six Zero Foxtrot, cleared through Bravo airspace, maintain four thousand five hundred while in Bravo airspace.'],
                ['me', 'Cleared through Bravo airspace, maintain four thousand five hundred, Cessna Three One Six Zero Foxtrot.']],
            },
            { warn: '“Radar contact” or a squawk code is not a clearance into Class B. Wait for the word “cleared”. {3-2-3}' },
            { tip: 'Student pilots need extra training and an endorsement to fly in Class B on their own. At 12 of the busiest airports, the pilot in command must have at least a private pilot certificate to take off or land. {3-2-3}' },
            { h: 'Special VFR' },
            "Weather below the VFR minimums at the airport? You may ask for a special VFR clearance to leave or come in. You need 1 statute mile of visibility and must stay clear of clouds. At night you also need an instrument rating and an airplane equipped for IFR. Some busy airports don't allow it at all. {4-4-6}",
            {
              t: 'Leaving in poor visibility', talk: [
                ['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, south ramp, request special V-F-R departure to the east.'],
                ['Lakeside Tower', 'Cessna Three One Six Zero Foxtrot, cleared out of Lakeside surface area, east of Lakeside airport, maintain special V-F-R conditions at or below two thousand.'],
                ['me', 'Cleared out of Lakeside surface area to the east, special V-F-R at or below two thousand, Cessna Three One Six Zero Foxtrot.']],
            },
          ],
        },
      ],
    },
    {
      t: 'Without a tower', ch: [
        {
          id: 'ctaf', t: 'Airports without a tower', d: 'Self-announce on the CTAF', b: [
            'There is no controller here, so pilots tell each other where they are and what they will do. They do it on one shared frequency, the CTAF (common traffic advisory frequency). {4-1-9}',
            {
              call: [
                ['The airport and “traffic”', 'Cedar Creek traffic,'],
                ['Who you are', 'Cessna Three One Six Zero Foxtrot,'],
                ['Where you are', 'one zero miles northwest, three thousand, descending,'],
                ['What you will do', 'landing runway three six,'],
                ['The airport again', 'Cedar Creek.']],
            },
            'The airport comes first and last because other airports nearby may use the same frequency. {4-1-9}',
            {
              fig: 'svg:ctaf', cap: 'When to talk. Runway 36 with left turns. {4-1-9}', key: [
                '10 miles out.', 'Entering downwind.', 'Base.', 'Final.', 'Off the runway.',
                ['A', 'Leaving: before you taxi.'], ['B', 'Leaving: before you taxi onto the runway.']],
            },
            {
              t: 'Coming in', talk: [
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, entering left downwind runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, left base runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, final runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, clear of runway three six, Cedar Creek.']],
            },
            {
              t: 'Going out', talk: [
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, east ramp, taxiing to runway three six, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, departing runway three six, departing the pattern to the west, climbing to three thousand five hundred, Cedar Creek.']],
            },
            { h: 'Do and don\'t' },
            {
              ul: [
                'Listen from 10 miles out until you land. When you leave, listen from start-up until you are 10 miles away.',
                'Say the runway number, not “the active runway”.',
                'Never say “Traffic in the area, please advise”. The AIM says not to use it under any condition.',
                'Some airplanes have no radio, and some pilots say nothing. Keep looking.',
                'The FAA discourages VFR straight-in approaches. If you fly one, announce it 8 to 10 miles out. You have no priority over traffic in the pattern.'],
              ref: ['4-1-9'],
            },
            { h: 'Which frequency?' },
            {
              head: ['Airport', 'Use'], rows: [
                ['It has a UNICOM', 'The CTAF on the chart, such as 122.8'],
                ['No tower, no UNICOM', 'MULTICOM, 122.9'],
                ['The tower is closed', 'The CTAF, often the tower frequency']],
              ref: ['4-1-9', '4-1-11'],
            },
            { h: 'Asking UNICOM' },
            { aim: '4-1-9', talk: [['me', 'Frederick UNICOM, Cessna Eight Zero One Tango Foxtrot, 10 miles southeast, descending through (altitude), landing Frederick, request wind and runway information, Frederick.']] },
            { h: 'Turning on the runway lights' },
            'At many airports you can turn on the lights with your microphone button. The frequency is in the Chart Supplement, not on the sectional chart. Click this many times within 5 seconds: {2-1-8}',
            { head: ['Clicks', 'Runway lights'], big: 1, rows: [['7', 'Highest'], ['5', 'Medium or lower'], ['3', 'Lowest']] },
            'Always start with 7. The lights stay on for 15 minutes.',
          ],
        },
        {
          id: 'fss', t: 'Flight Service', d: 'Flight plans, weather and 122.2', b: [
            'Flight Service gives weather briefings, handles flight plans, and helps pilots who are lost or in trouble. On the radio its name is “Radio”. {4-1-3}',
            { aim: '4-2-14', talk: [['me', 'Dayton radio, November One Two Three Four Five on one two two point two, over Springfield V-O-R, over.']] },
            "Say which frequency you are calling on and where you are, so they can pick the right transmitter. If you don't know the frequency, try 122.2. {4-2-14} {4-2-3}",
            { h: 'Your VFR flight plan' },
            {
              ol: [
                "**File it** before you go. Most VFR flights don't need one, but it means people will look for you if you don't arrive.",
                '**Activate it** with Flight Service when you leave. Tower does not do it for you.',
                '**Update it** if you will be late.',
                '**Close it** after you land. If you forget, the search starts half an hour after your planned arrival. Tower does not close it either.'],
              ref: ['5-1-5', '5-1-14'],
            },
            {
              t: 'Activating a flight plan', talk: [
                ['me', 'Summit Radio, Cessna Three One Six Zero Foxtrot on one two two point two, over Lakeside, over.'],
                ['Summit Radio', 'Cessna Three One Six Zero Foxtrot, Summit Radio, go ahead.'],
                ['me', 'Cessna Three One Six Zero Foxtrot, off Lakeside at one five four zero Zulu, please activate my V-F-R flight plan to Cedar Creek.']],
            },
            { h: 'Reporting the weather' },
            "Tell Flight Service, or the controller you are talking to, about clouds, visibility, ice, turbulence and wind. Give your position, time, altitude and airplane type. Don't worry about the format. {7-1-18}",
            { t: 'A pilot report', talk: [['me', 'Cessna Six Zero Foxtrot, pilot report. Cessna One Seventy-Two, one zero miles south of Lakeside at one six one five Zulu, four thousand five hundred, light turbulence, visibility five miles in haze.']] },
          ],
        },
      ],
    },
    {
      t: 'When things go wrong', ch: [
        {
          id: 'unsure', t: 'Unsure, lost or unable', d: 'Ask early, and say no when you must', b: [
            "You are the pilot in command. A clearance never lets you break a rule or do something unsafe. When one doesn't work for you, it is your job to ask for another. {4-4-1}",
            { h: '“Unable” is a complete answer' },
            {
              t: 'A heading into cloud', ref: ['5-5-6'], talk: [
                ['Summit Approach', 'Cessna Six Zero Foxtrot, turn right heading three six zero.'],
                ['me', 'Unable, clouds ahead. Request heading zero three zero, Cessna Six Zero Foxtrot.'],
                ['Summit Approach', 'Cessna Six Zero Foxtrot, roger, fly heading zero three zero.'],
                ['me', 'Heading zero three zero, Cessna Six Zero Foxtrot.']],
            },
            { h: 'When you are not sure' },
            {
              head: ['You say', 'When'], rows: [
                ['Say again', 'You missed it.'],
                ['Verify', 'You want it confirmed: “Verify cleared to land runway two seven.”'],
                ['Speak slower', 'It came too fast.'],
                ['Request progressive taxi', 'You need directions on the ground.']],
            },
            { h: 'Lost' },
            'Speak up the moment you doubt your position, your fuel or the weather. The AIM calls that at least an urgency condition, so you are not calling too early. {6-1-2}',
            {
              t: 'Asking where you are', talk: [
                ['me', 'Summit Approach, Cessna Three One Six Zero Foxtrot, student pilot, four thousand five hundred, not sure of my position, request help.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, Summit Approach, squawk four three two one and ident.'],
                ['me', 'Squawk four three two one and ident, Cessna Three One Six Zero Foxtrot.'],
                ['Summit Approach', 'Cessna Three One Six Zero Foxtrot, radar contact, one two miles north of Lakeside. Fly heading one eight zero for Lakeside.'],
                ['me', 'Heading one eight zero, Cessna Three One Six Zero Foxtrot.']],
            },
            "Don't know who to call? Use 121.5. {6-3-1}",
            { h: 'Weather closing in' },
            "Without an instrument rating, stay in VFR weather if there is any way to do it. If there isn't, tell the controller, say that you are not instrument rated, and declare an emergency. {6-2-1}",
            { t: 'Caught in cloud', talk: [['me', 'Mayday, Mayday, Mayday, Summit Approach, Cessna Three One Six Zero Foxtrot, V-F-R in cloud, not instrument rated, request vectors to clear weather, heading two seven zero, four thousand.']] },
            { h: 'Going around weather' },
            'Ask early. Say how many degrees, which way, and for how many miles. {7-1-12}',
            { t: 'Rain ahead', talk: [['me', 'Summit Approach, Cessna Six Zero Foxtrot, request two zero degrees right for one zero miles, weather ahead.']] },
            { tip: "ATC radar shows rain, as light, moderate, heavy or extreme. It can't see clouds or turbulence, so tell them what you see. {7-1-12}" },
            { h: 'Low on fuel' },
            {
              head: ['You say', 'It means'], rows: [
                ['Minimum fuel', "You can't take a long delay. It is a warning, not an emergency, and gives you no priority."],
                ['Declaring an emergency', 'You need to go first. Give your fuel in minutes.']],
              ref: ['5-5-15'],
            },
            { aim: '5-5-15', talk: [['me', 'Salt Lake Approach, United 621, “minimum fuel.”']] },
          ],
        },
        {
          id: 'emergency', t: 'Emergencies', d: 'Mayday, pan-pan, 121.5 and 7700', b: [
            { warn: 'Fly the airplane first. Talk when you have a hand free.' },
            {
              head: ['Say three times', 'When'], rows: [
                ['Mayday', '**Distress.** You are in serious danger and need help now: fire, engine failure, loss of control.'],
                ['Pan-pan', '**Urgency.** You are worried about safety but not in immediate danger: lost, low on fuel, a sick passenger.']],
              ref: ['6-1-2', '6-3-1'],
            },
            'In an emergency you may break the flight rules as far as you need to. If that means leaving a clearance, tell ATC as soon as you can. {6-1-1}',
            { h: 'Where to call' },
            {
              ul: [
                'The frequency you are on, if someone is there.',
                'Otherwise **121.5**. Most towers and radar facilities listen to it.',
                'Talking to ATC already? Keep the code they gave you. If you can\'t reach anyone, squawk **7700**.'],
              ref: ['6-3-1', '6-3-2'],
            },
            { h: 'What to say' },
            'Say as much of this as you can. The order below is the one the AIM prefers. {6-3-2}',
            {
              call: [
                ['Mayday or pan-pan, three times', 'Mayday, Mayday, Mayday,'],
                ['Who you are calling', 'Lakeside Tower,'],
                ['Who you are, and your type', 'Cessna Three One Six Zero Foxtrot, Cessna One Seventy-Two,'],
                ["What is wrong", 'engine failure,'],
                ['Weather', 'visibility good,'],
                ['What you will do, what you need', 'landing in a field, send help,'],
                ['Position and heading', 'five miles east of Lakeside, heading two seven zero,'],
                ['Altitude', 'one thousand eight hundred,'],
                ['Fuel, in minutes', 'one two zero minutes fuel,'],
                ['People on board', 'two on board.']],
            },
            {
              t: 'An urgency call', talk: [
                ['me', 'Pan-pan, pan-pan, pan-pan, Summit Approach, Cessna Three One Six Zero Foxtrot, sick passenger, landing at Lakeside, request an ambulance, one zero miles north of Lakeside, four thousand five hundred.']],
            },
            { h: 'After the first call' },
            {
              ul: [
                'Climb if you can. Radio and radar both reach you better.',
                "Do what they tell you, and ask when something isn't clear.",
                "Don't change frequency unless you have to. If you must, say so first.",
                'Landing off the airport? Turn on the emergency locator transmitter (ELT) if you can, and stay with the airplane afterward.'],
              ref: ['6-3-2'],
            },
            { h: 'When you hear a mayday' },
            'Stop talking and keep listening. “Mayday” means silence for everyone else on that frequency. If nobody answers the call, try to help. {6-3-1}',
            { h: 'Hijacking' },
            'Squawk 7500. ATC will ask you to verify it. If you set it by mistake, say clearly that nobody is hijacking you. {6-3-4}',
            { h: 'Intercepted by a military airplane' },
            { fig: 'faa:aim-5-6-1', cap: 'What an interception looks like.' },
            {
              ol: [
                'Follow its signals right away. Rocking wings mean “follow me”. Rock yours to answer.',
                'Call on 121.5. Say who you are, where you are, and what your flight is for.',
                'Squawk 7700 unless ATC tells you otherwise.'],
              ref: ['5-6-13', '5-6-14'],
            },
          ],
        },
        {
          id: 'lostcomm', t: 'Radio failure and light signals', d: '7600, and reading the light gun', b: [
            'Try the simple things first: volume, frequency, headset plugs, the other radio. Then try the last frequency that worked, Flight Service, or 121.5. {4-2-2} {6-4-3}',
            {
              ul: [
                'Squawk **7600**. {6-4-2}',
                'Stay in VFR weather and land as soon as practicable. {6-4-1}'],
            },
            { h: 'The light signals' },
            { fig: 'svg:lightgun c=green m=steady air=1', cap: 'Without a radio, Tower talks to you with a narrow beam of colored light.' },
            {
              lights: [
                ['g', 'Steady green', 'Cleared for takeoff', 'Cleared to land'],
                ['g f', 'Flashing green', 'Cleared for taxi', 'Return for landing, then expect steady green'],
                ['r', 'Steady red', 'Stop', 'Give way to other aircraft and continue circling'],
                ['r f', 'Flashing red', 'Taxi clear of the runway in use', 'Airport unsafe, do not land'],
                ['w f', 'Flashing white', 'Return to starting point on airport', 'Not applicable'],
                ['a', 'Alternating red and green', 'Exercise extreme caution', 'Exercise extreme caution']],
              ref: ['4-3-13'],
            },
            { h: 'Landing without a radio' },
            {
              ol: [
                'Stay outside or above the Class D airspace until you can see which way the traffic goes.',
                'Join the traffic pattern and watch the tower for lights.',
                'Answer by rocking your wings. At night, blink your landing or navigation lights.'],
              ref: ['4-2-13'],
            },
            {
              head: ['Only this is dead', 'What to do'], rows: [
                ['Receiver', 'Keep talking. Give your type, position and altitude, say you want to land, and ask for light signals. Call again 3 to 5 miles out, on downwind and on base.'],
                ['Transmitter', 'Keep listening on the tower frequency, and watch for lights.']],
              ref: ['4-2-13'],
            },
            { t: 'You can talk but not hear', talk: [['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, receiver inoperative, Cessna One Seventy-Two, one zero miles west, two thousand five hundred, landing Lakeside, request light signals.']] },
            { h: 'Leaving without a radio' },
            'Phone the tower first and ask. If they agree, watch for their lights. Answer by moving your ailerons or rudder, or by blinking your lights at night. {4-2-13}',
          ],
        },
      ],
    },
    {
      t: 'Keep it handy', ch: [
        {
          id: 'script', t: 'One flight, call by call', d: 'Every line from ramp to ramp', b: [
            'A VFR flight from Lakeside, which has a tower, to Cedar Creek, which does not. Read your lines out loud. It is the best practice there is on the ground.',
            {
              t: '1. Leaving Lakeside', talk: [
                ['', 'You have listened to ATIS information Sierra.'],
                ['me', 'Lakeside Ground, Cessna Three One Six Zero Foxtrot, south ramp with information Sierra, ready to taxi, V-F-R eastbound.'],
                ['Lakeside Ground', 'Cessna Three One Six Zero Foxtrot, Lakeside Ground, runway two seven, taxi via Bravo, Alpha, hold short of runway one eight.'],
                ['me', 'Runway two seven via Bravo, Alpha, hold short of runway one eight, Cessna Three One Six Zero Foxtrot.'],
                ['Lakeside Ground', 'Cessna Six Zero Foxtrot, cross runway one eight at Alpha.'],
                ['me', 'Cross runway one eight at Alpha, Cessna Six Zero Foxtrot.'],
                ['', 'Run-up done. You change to Tower.'],
                ['me', 'Lakeside Tower, Cessna Three One Six Zero Foxtrot, holding short of runway two seven at Alpha, ready for departure, V-F-R eastbound.'],
                ['Lakeside Tower', 'Cessna Three One Six Zero Foxtrot, Lakeside Tower, runway two seven, cleared for takeoff.'],
                ['me', 'Runway two seven, cleared for takeoff, Cessna Three One Six Zero Foxtrot.']],
            },
            {
              t: '2. On the way', talk: [
                ['Lakeside Tower', 'Cessna Six Zero Foxtrot, contact Summit Departure, one two four point six.'],
                ['me', 'One two four point six, Cessna Six Zero Foxtrot.'],
                ['me', 'Summit Departure, Cessna Three One Six Zero Foxtrot, Cessna One Seventy-Two, five miles east of Lakeside, two thousand five hundred, climbing five thousand five hundred, V-F-R to Cedar Creek, request traffic advisories.'],
                ['Summit Departure', 'Cessna Three One Six Zero Foxtrot, Summit Departure, squawk four three two one.'],
                ['me', 'Squawk four three two one, Cessna Three One Six Zero Foxtrot.'],
                ['Summit Departure', 'Cessna Six Zero Foxtrot, radar contact, seven miles east of Lakeside.'],
                ['me', 'Cessna Six Zero Foxtrot, roger.'],
                ['Summit Departure', "Cessna Six Zero Foxtrot, traffic, ten o'clock, four miles, northbound, altitude unknown."],
                ['me', 'Traffic in sight, Cessna Six Zero Foxtrot.'],
                ['me', 'Summit Departure, Cessna Six Zero Foxtrot, Cedar Creek in sight, request frequency change.'],
                ['Summit Departure', 'Cessna Six Zero Foxtrot, radar service terminated, squawk V-F-R, change to advisory frequency approved.'],
                ['me', 'Squawk V-F-R, change to advisory approved, Cessna Six Zero Foxtrot.']],
            },
            {
              t: '3. Landing at Cedar Creek', talk: [
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, one zero miles west, three thousand, descending, landing runway three six, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, entering left downwind runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, left base runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, final runway three six, full stop, Cedar Creek.'],
                ['me', 'Cedar Creek traffic, Cessna Three One Six Zero Foxtrot, clear of runway three six, Cedar Creek.']],
            },
          ],
        },
        {
          id: 'phrases', t: 'Phrasebook', d: 'What the common words mean', b: [
            "Short meanings in plain words. Tap a phrase for the FAA's own definition in the Pilot/Controller Glossary. {4-2-1}",
            {
              words: [
                ['Answers', [
                  ['Acknowledge', 'Tell me you got this message.', 'a#pcg-acknowledge'],
                  ['Affirmative', 'Yes.', 'a#pcg-affirmative'],
                  ['Negative', 'No, or permission not granted, or that is not correct.', 'n#pcg-negative'],
                  ['Roger', 'I got all of your last message. Not an answer to a yes-or-no question.', 'r#pcg-roger'],
                  ['Wilco', 'I got it, I understand it, and I will do it.', 'w#pcg-wilco'],
                  ['Unable', "I can't do that.", 'u#pcg-unable'],
                  ['Stand by', 'Wait. It is not a yes and not a no.', 's#pcg-stand-by'],
                  ['That is correct', 'You understood it right.', 't#pcg-that-is-correct'],
                  ['Go ahead', 'Say your message. It never means anything else.', 'g#pcg-go-ahead'],
                  ['Over', 'I am done talking and expect an answer.', 'o#pcg-over'],
                  ['Out', 'The conversation is over. No answer expected.', 'o#pcg-out']]],
                ['Getting it right', [
                  ['Say again', 'Repeat that. You can ask for one part: “say again all after…”', 's#pcg-say-again'],
                  ['I say again', 'I am repeating the message.', 'i#pcg-i-say-again'],
                  ['Speak slower', 'Talk more slowly.', 's#pcg-speak-slower'],
                  ['Words twice', 'Reception is bad. Say every phrase twice.', 'w#pcg-words-twice'],
                  ['Read back', 'Repeat my message to me.', 'r#pcg-read-back'],
                  ['Correction', 'I made a mistake. The right version follows.', 'c#pcg-correction'],
                  ['Verify', 'Confirm this.', 'v#pcg-verify'],
                  ['How do you hear me?', 'How well does my radio come through?', 'h#pcg-how-do-you-hear-me'],
                  ['Blocked', 'Two people talked at once and the call was lost.', 'b#pcg-blocked'],
                  ['Say altitude', 'Tell me your altitude, to the nearest 100 feet.', 's#pcg-say-altitude'],
                  ['Say heading', 'Tell me the heading you are flying.', 's#pcg-say-heading'],
                  ['Advise intentions', 'Tell me what you plan to do.', 'a#pcg-advise-intentions'],
                  ['Contact', 'Change frequency and call them.', 'c#pcg-contact'],
                  ['Monitor', "Change frequency and listen. Don't call.", 'm#pcg-monitor'],
                  ['Transmitting in the blind', "I can't hear you, but you may be able to hear me.", 't#pcg-transmitting-in-the-blind']]],
                ['On the ground', [
                  ['Progressive taxi', 'Taxi directions one step at a time.', 'p#pcg-progressive-taxi'],
                  ['Line up and wait', 'Go onto the runway, line up, and stop. Not a takeoff clearance.', 'l#pcg-line-up-and-wait-luaw'],
                  ['Cleared for takeoff', 'You may take off.', 'c#pcg-cleared-for-takeoff'],
                  ['Abort', 'Stop what you are doing, such as a takeoff.', 'a#pcg-abort'],
                  ['Expedite', 'Do it promptly, before it becomes a problem.', 'e#pcg-expedite'],
                  ['Immediately', 'Do it now. Someone could be in danger.', 'i#pcg-immediately'],
                  ['Have numbers', 'I have the wind, runway and altimeter setting. It does not cover the ATIS.', 'h#pcg-have-numbers']]],
                ['In the pattern', [
                  ['Closed traffic', 'Takeoffs and landings without leaving the pattern.', 'c#pcg-closed-traffic'],
                  ['Straight-in', 'Join on final without flying the rest of the pattern.', 's#pcg-straight-in-approach-vfr'],
                  ['Final', 'Lined up with the runway to land.', 'f#pcg-final'],
                  ['Abeam', 'About 90 degrees off your left or right side.', 'a#pcg-abeam'],
                  ['Make short approach', 'Turn in early for a short final.', 'm#pcg-make-short-approach'],
                  ['Cleared to land', 'You may land.', 'c#pcg-cleared-to-land'],
                  ['Cleared for the option', 'Touch-and-go, stop-and-go, low approach or full stop. You choose.', 'c#pcg-cleared-for-the-option'],
                  ['Touch-and-go', 'Land and take off again without stopping.', 't#pcg-touch-and-go'],
                  ['Stop-and-go', 'Land, stop on the runway, and take off from there.', 's#pcg-stop-and-go'],
                  ['Low approach', 'Come down along the runway without touching it.', 'l#pcg-low-approach'],
                  ['Go around', "Don't land. Climb and fly the pattern again.", 'g#pcg-go-around']]],
                ['Radar and traffic', [
                  ['Squawk', 'Set this transponder code.', 's#pcg-squawk-mode-code-function'],
                  ['Ident', 'Press the IDENT button.', 'i#pcg-ident'],
                  ['Radar contact', 'I have found you on radar and will follow your flight.', 'r#pcg-radar-contact'],
                  ['Radar contact lost', "I can't see you on radar any more.", 'r#pcg-radar-contact-lost'],
                  ['Radar service terminated', 'I have stopped following your flight on radar.', 'r#pcg-radar-service-terminated'],
                  ['Traffic', 'Another aircraft is near you or your route.', 't#pcg-traffic-advisories'],
                  ['Traffic in sight', 'I see the aircraft you told me about.', 't#pcg-traffic-in-sight'],
                  ['Negative contact', "I don't see that traffic. Also: I couldn't reach them on that frequency.", 'n#pcg-negative-contact'],
                  ['Traffic no factor', 'You can forget about that traffic.', 't#pcg-traffic-no-factor'],
                  ['Traffic no longer observed', 'It is off my radar, but it may still be there.', 't#pcg-traffic-no-longer-observed'],
                  ['Vector', 'A heading from the controller.', 'v#pcg-vector'],
                  ['Fly heading', 'Turn to this heading, the short way around.', 'f#pcg-fly-heading-degrees'],
                  ['Maintain', 'Stay at this altitude, or keep doing this.', 'm#pcg-maintain'],
                  ["At pilot's discretion", 'Climb or descend when you like. Once you leave an altitude, you may not go back to it.', 'p#pcg-pilot-s-discretion'],
                  ['When able', 'Do it at the first chance you get.', 'w#pcg-when-able'],
                  ['Resume own navigation', 'Your heading is up to you again.', 'r#pcg-resume-own-navigation']]],
                ['Trouble', [
                  ['Mayday', 'Distress. Grave danger, help needed now. Say it three times.', 'm#pcg-mayday'],
                  ['Pan-pan', 'Urgency. Something is wrong, but no immediate danger. Say it three times.', 'p#pcg-pan-pan'],
                  ['Emergency', 'A distress or an urgency condition.', 'e#pcg-emergency'],
                  ['Safety alert', 'You are too close to the ground, an obstacle or another aircraft.', 's#pcg-safety-alert'],
                  ['Minimum fuel', "I can't take much delay. Not an emergency yet.", 'm#pcg-minimum-fuel'],
                  ['Lost communications', 'My radio has failed. Such an airplane is also called NORDO, for “no radio”.', 'l#pcg-lost-communications']]],
              ],
            },
          ],
        },
      ],
    },
  ],
};
