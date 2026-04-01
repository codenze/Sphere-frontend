export const GEO_DATA: Record<string, Record<string, Record<string, string[] | Record<string, string[]>>>> = {
  "Pakistan": {
    "Islamabad Capital Territory": {
      "Islamabad": {
        "Sector F-6": ["F-6/1", "F-6/2", "F-6/3", "F-6/4", "F-6 Markaz (Jinnah Super Market)"],
        "Sector F-7": ["F-7/1", "F-7/2", "F-7/3", "F-7/4", "F-7 Markaz (Jinnah Super Market)"],
        "Sector F-8": ["F-8/1", "F-8/2", "F-8/3", "F-8/4", "F-8 Markaz"],
        "Sector F-10": ["F-10/1", "F-10/2", "F-10/3", "F-10/4", "F-10 Markaz"],
        "Sector F-11": ["F-11/1", "F-11/2", "F-11/3", "F-11/4", "F-11 Markaz"],

        "Sector G-6": ["G-6/1", "G-6/2", "G-6/3", "G-6/4", "Aabpara Market (G-6 Markaz)"],
        "Sector G-7": ["G-7/1", "G-7/2", "G-7/3", "G-7/4", "G-7 Markaz"],
        "Sector G-8": ["G-8/1", "G-8/2", "G-8/3", "G-8/4", "G-8 Markaz"],
        "Sector G-9": ["G-9/1", "G-9/2", "G-9/3", "G-9/4", "G-9 Markaz"],
        "Sector G-10": ["G-10/1", "G-10/2", "G-10/3", "G-10/4", "G-10 Markaz"],
        "Sector G-11": ["G-11/1", "G-11/2", "G-11/3", "G-11/4", "G-11 Markaz"],

        "Sector G-13": ["G-13/1", "G-13/2", "G-13/3", "G-13 Markaz"],
        "Sector G-14": ["G-14/1", "G-14/2", "G-14/3", "G-14 Markaz"],

        "Sector I-8": ["I-8/1", "I-8/2", "I-8/3", "I-8 Markaz"],
        "Sector I-9": ["I-9/1", "I-9/2", "I-9/3", "I-9 Markaz"],
        "Sector I-10": ["I-10/1", "I-10/2", "I-10/3", "I-10 Markaz"],

        "DHA Phase 1": ["Block A", "Block B", "Block C", "DHA Phase 1 Markaz"],
        "DHA Phase 2": ["Block A", "Block B", "Block C", "DHA Phase 2 Markaz"],
        "DHA Valley": ["Block A", "Block B", "DHA Valley Markaz"],

        "Bahria Town Phase 1-6": ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6"],
        "Bahria Town Phase 7-8": ["Phase 7", "Phase 8"],

        "Blue Area": ["Blue Area Commercial Street 1", "Blue Area Commercial Street 2", "Blue Area Corporate Area"],
        "Bani Gala": ["Main Area", "Lake View", "Hill View"],
        "Chak Shahzad": ["Farm Houses", "Main Road"],

        "E-11": ["E-11/1", "E-11/2", "E-11/3", "E-11/4", "E-11 Markaz (Main Market)"],

        "Shah Allah Dita": ["Ali Muhammad Colony", "Village", "Surrounding Area"],

        "Other": ["Misc Areas"]
      }
    },
    "Punjab": {
      "Lahore": [
        "DHA Lahore", "Gulberg", "Model Town", "Bahria Town Lahore", "Johar Town",
        "Wapda Town", "Cantt", "Iqbal Town", "Faisal Town", "Other"
      ],
      "Rawalpindi": [
        "Askari", "Bahria Town", "Saddar", "Cantt", "Satellite Town", "Chaklala", "Other"
      ],
      "Faisalabad": ["Madina Town", "Peoples Colony", "Gulberg", "Other"],
      "Multan": ["Gulgasht Colony", "Bosan Road", "Cantt", "Other"],
      "Gujranwala": ["Wapda Town", "Satellite Town", "DC Colony", "Other"]
    },
    "Sindh": {
      "Karachi": [
        "Clifton", "DHA Karachi", "Saddar", "Gulshan-e-Iqbal", "Nazimabad",
        "North Nazimabad", "Tariq Road", "PECHS", "Korangi", "Malir", "Other"
      ],
      "Hyderabad": ["Latifabad", "Qasimabad", "Cantt", "Other"],
      "Sukkur": ["Barrage Colony", "Military Road", "Other"],
      "Larkana": ["VIP Road", "Sachchal Colony", "Other"]
    },
    "Khyber Pakhtunkhwa": {
      "Peshawar": ["Hayatabad", "University Town", "Cantt", "Saddar", "Other"],
      "Mardan": ["Sheikh Maltoon Town", "Cantt", "Other"],
      "Abbottabad": ["Jinnahabad", "Mandian", "Cantt", "Other"],
      "Swat": ["Mingora", "Saidu Sharif", "Other"]
    },
    "Balochistan": {
      "Quetta": [
        "Quetta City Tehsil",
        "Quetta Saddar Tehsil"
      ],
      "Gwadar": [
        "Gwadar Tehsil",
        "Jiwani Tehsil",
        "Pasni Tehsil",
        "Ormara Tehsil"
      ],
      "Khuzdar": [
        "Khuzdar Tehsil",
        "Wadh Tehsil",
        "Moola Tehsil",
        "Nal Tehsil"
      ]
    },
    "Gilgit-Baltistan": {
      "Gilgit": {
        "Juglot": ["Juglot", "Jutial", "Jutial-II"],
        "Danyor": ["Danyor", "Chikuskot", "Oshikandas", "Jalalabad", "Bagrot"],
        "Gilgit": ["Sakwar", "Nomal", "Khomer", "Jutial"]
      },
      "Skardu": {
        "Gultari": ["Gultari"],
        "Skardu": ["Skardu City", "Hussainabad", "Satpara"],
        "Gamba": ["Gamba"],
        "Rondu": ["Rondu"]
      },
      "Karmang": {
        "Karmang": ["Karmang UC1"]
      },
      "Shigar": {
        "Shigar": ["Shigar", "Gulabpur"],
        "Gulabpur": ["Gulabpur UC"]
      },
      "Hunza": {
        "Aliabad": ["Aliabad", "Altit", "Karimabad", "Ganish"],
        "Gojal": ["Sost", "Passu", "Hussaini", "Shishkat"],
        "Shinaki": ["Nasirabad"]
      },
      "Nagar": {
        "Nagar 1": ["Minapin", "Hopar"],
        "Nagar 2": ["Nagar Khas", "Ghulkin"],
        "Chalt": ["Chalt UC"]
      },
      "Ghizer": {
        "Gupis": ["Gupis", "Phakuch"],
        "Ishkoman": ["Ishkoman", "Chatorkhand"],
        "Yasin": ["Yasin", "Thoi"],
        "Punial": ["Sher Qila", "Gahkuch"],
        "Phander": ["Phander", "Handrab"]
      },
      "Diamer": {
        "Goharabad": ["Goharabad UC"],
        "Chilas": ["Chilas", "Tangir (border area)"],
        "Babusar": ["Babusar UC"]
      },
      "Darel": {
        "Darel": ["Darel UC1", "Darel UC2"]
      },
      "Tangir": {
        "Tangir": ["Tangir UC1", "Tangir UC2"]
      },
      "Astore": {
        "Astore Town": ["Astore Town UC"],
        "Rama": ["Rama"],
        "Rupal Valley": ["Rupal"],
        "Minimarg": ["Minimarg"],
        "Other": ["Gorikot", "Gudai"]
      },
      "Ghanche": {
        "Khaplu": ["Khaplu", "Thallay"],
        "Mashabrum": ["Mashabrum UC"],
        "Haldi (Ghowari)": ["Haldi"],
        "Chobat": ["Chobat"],
        "Daghoni": ["Daghoni"],
        "Karis": ["Karis"]
      }
    },
    "Azad Kashmir": {
      "Muzaffarabad": ["Chattar", "Chehla Bandi", "Other"],
      "Mirpur": ["Sector F", "Sector G", "Other"]
    }
  }
};

export const getCountries = () => Object.keys(GEO_DATA);
export const getStates = (country: string) => GEO_DATA[country] ? Object.keys(GEO_DATA[country]) : [];
export const getCities = (country: string, state: string) => GEO_DATA[country]?.[state] ? Object.keys(GEO_DATA[country][state]) : [];

export const getSubdivisions = (country: string, state: string, city: string) => {
  const data = GEO_DATA[country]?.[state]?.[city];
  if (!data) return [];
  return Array.isArray(data) ? data : Object.keys(data);
};

export const getLocalities = (country: string, state: string, city: string, subdivision: string) => {
  const data = GEO_DATA[country]?.[state]?.[city];
  if (!data || Array.isArray(data)) return [];
  return (data as any)[subdivision] || [];
};

// Legacy alias for compatibility during migration
export const getAreas = getSubdivisions;
