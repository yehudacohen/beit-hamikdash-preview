# Guided tour: the narration script

Nothing has been recorded yet. Edit any stop in place, or note the stop number and what you want
changed.

**How to read this document.**
- Blockquoted text (`>`) is spoken aloud by the narrator.
- **Tour cues** (`tool: set_time(...)`) sit outside the blockquotes so they are never read aloud.
  They mark where the tour runner should move the simulation clock (`atHour` in `app/web/mikdash.js`),
  optionally jumping to a named service step (`step="..."`) and toggling playback (`play=true|false`).
  Hours use the model's even-day clock, with sunrise at `6.0` (6:00 am) and sunset at `18.0` (6:00 pm).
- **Basis** is editorial metadata for review and is not spoken. Where sources disagree or stay silent,
  the spoken text says so plainly.

**Order.** Solomon's Temple first, then the rebuilt Temple of the returned exiles, then Herod's
building, so you can see what grew and what disappeared. Staying in Herod's Temple, Chapter 4 runs
the clock through a single weekday from night to night, Chapter 5 walks through the major festivals
and Yom Kippur, and Chapter 6 covers the destruction. Yechezkel's vision comes last because it was
never built. Each chapter can also be started on its own.

| Part | Stops | Words | Minutes |
|---|---|---|---|
| Chapter 1. Solomon's house | 16 | 1,273 | 9 |
| Chapter 2. The house of those who returned | 6 | 559 | 4 |
| Chapter 3. Herod's house | 14 | 1,427 | 10 |
| Side trips in Herod's house (optional) | 16 | 1,517 | 11 |
| Chapter 4. A day in the Temple | 12 | 1,288 | 9 |
| Chapter 5. The year | 10 | 1,190 | 9 |
| Chapter 6. The end of the house | 2 | 259 | 2 |
| Chapter 7. Yechezkel's vision | 6 | 620 | 4 |
| **Main tour (without side trips)** | **66** | **6,616** | **47** |

Minutes are estimated at ~140 words per minute, excluding movement between stops.

---

## Chapter 1. Solomon's house

### 1.1 Mount Moriah
*Where you are: above the eastern side, looking west.*
`tool: set_period(period="first-temple")`
`tool: go_to(place="first-east-gate")`
`tool: set_time(hour=6.0, step="slaughter", play=true)` — *6:00 am: sunrise catching the eastern facade as the morning offering begins.*
`tool: drift(yaw=14, pitch=-3, duration=28)` — *Slow establishing sunrise pan across Solomon's Temple.*

> We're starting about three thousand years ago, just after sunrise on Mount Moriah in Jerusalem.
> Chronicles places Solomon's Temple on the threshing floor David bought here. The work began in
> Solomon's fourth year as king and took seven years to finish. Because every stone was cut and
> dressed at the quarry beforehand, the Book of Kings notes that no hammer, axe, or iron tool was
> heard on the site while the building went up. Everything you're looking at is a reconstruction:
> parts come straight from the biblical text, parts reflect centuries of debate, and plenty of the
> missing measurements are our own fill-ins. As we walk through, I'll flag which is which.

**Basis:** II Chronicles 3:1; I Kings 6:1, 6:7, 6:38. The surrounding hills and city are a schematic setting.

### 1.2 The courts
*Where you are: the great court, facing the inner wall.*
`tool: go_to(place="first-hearths")`
`tool: drift(yaw=12, pitch=1, duration=22)`

> Solomon laid out two enclosures. Out here in the great court, ordinary people gathered, bowed, and
> ate their festive offerings. Past that wall lies the inner court of the priests, built from three
> courses of dressed stone topped with a course of cedar beams, with Levites posted as gatekeepers.
> Neither Kings nor Chronicles gives the dimensions of these courts, so the footprint you're walking
> across is our own estimate.

**Basis:** I Kings 6:36; II Chronicles 4:9; I Chronicles 26. Court dimensions and gate forms are extrapolated.

### 1.3 The chambers of the court
*Where you are: by the rooms along the court.*
`tool: go_to(place="first-stores")`
`tool: set_time(hour=9.0, step="people", play=true)` — *9:00 am: mid-morning daytime activity as supplies and offerings move through the court.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Rooms lined the courts for storing temple treasuries, flour, wine, oil, and spices under the
> Levites' watch. In the Book of Jeremiah, the prophet brings the Rechabite family into one of these
> chambers, the room of the sons of Hanan right above a doorkeeper's quarters, to test their oath.
> By mid-morning, storerooms like these would have been busy supplying the day's offerings, though
> the text never tells us how many rooms there were or exactly where each sat.

**Basis:** I Chronicles 28:11–12, 9:29; Jeremiah 35:4. Room count and placement are extrapolated.

### 1.4 The altar
*Where you are: in front of the bronze altar.*
`tool: go_to(place="first-altar")`
`tool: drift(yaw=-14, pitch=2, duration=24)` — *Slow pan across the bronze altar and southern ramp.*

> Right ahead is the burnt-offering altar, twenty cubits square and ten high according to
> Chronicles. Since a cubit, or amah, is roughly half a metre, you're looking up at something about
> two storeys tall, built of bronze in this reading, though some sages hold it was stone beneath.
> Its fire burned around the clock and was never allowed to die out at night. A lamb went up here
> every morning at daybreak and a second one toward late afternoon, with families bringing their own
> thanksgiving and peace offerings throughout the daylight hours in between. Notice the ramp on the
> south: the Torah forbids climbing to the altar by steps.

**Basis:** II Chronicles 4:1; Leviticus 6:5–6; Numbers 28:3–4; Exodus 20:23. Ramp dimensions are borrowed from the later Temple; bronze vs. stone is a selectable dispute (`ft-altar`).

### 1.5 The king's platform
*Where you are: beside the bronze platform.*
`tool: go_to(place="first-altar")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Beside the altar stands a bronze platform five cubits square and three high. When the Temple was
> dedicated, Solomon stood up on it before the assembled crowd, then dropped to his knees with his
> hands spread toward the sky and prayed that God would answer anyone who turned toward this house
> in prayer, both Israelites and foreigners arriving from far away.

**Basis:** II Chronicles 6:13, 6:32–33.

### 1.6 The Sea
*Where you are: south-east of the house.*
`tool: go_to(place="first-sea")`
`tool: set_time(hour=6.2, step="slaughter", play=true)` — *6:12 am: early morning, when priests washed hands and feet before beginning the day's work.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> South-east of the sanctuary sits the bronze basin known simply as the Sea: ten cubits across from
> rim to rim, flared at the lip like a lily blossom, and resting on the backs of twelve cast-bronze
> oxen looking out three to each compass point. Chronicles says the priests drew water from it to
> wash before serving, first thing in the morning before touching an offering, and again through the
> day whenever they began a shift.

**Basis:** I Kings 7:23–26, 7:39; II Chronicles 4:6; Exodus 30:19–21.

### 1.7 The ten stands
*Where you are: among the stands.*
`tool: go_to(place="first-stands")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Flanking the house, five on the south and five on the north, are ten smaller bronze basins mounted
> on wheeled carts, their side panels cast with lions, oxen, and cherubim. Once an animal was
> slaughtered in the morning or during the day's offerings, priests brought the limbs over to these
> basins to rinse them before carrying them up the altar ramp.

**Basis:** I Kings 7:27–39; II Chronicles 4:6.

### 1.8 Yachin and Boaz
*Where you are: before the porch.*
`tool: go_to(place="first-pillars")`
`tool: set_time(hour=9.5, step="people", play=true)` — *9:30 am: bright morning sun on the bronze capitals and porch front.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Two massive hollow bronze columns frame the approach to the porch, each eighteen cubits tall and
> topped with latticework and rows of bronze pomegranates. Both were given names: Yachin on the
> south, Boaz on the north. Here we've placed them freestanding in front of the entrance, though
> commentators disagree on whether they stood free or supported the porch lintel. You can switch
> opinions in the Shittot menu to compare.

**Basis:** I Kings 7:15–22; selectable dispute (`ft-pillars`).

### 1.9 The porch
*Where you are: at the foot of the steps.*
`tool: go_to(place="first-ulam")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> The porch, called the Ulam, measures twenty cubits across and ten deep. Its height is an old
> textual puzzle: Chronicles puts it at a towering hundred and twenty cubits, while the Book of
> Kings leaves out its height altogether. The steps leading up to the threshold are our own addition
> to bridge the floor level.

**Basis:** I Kings 6:3; II Chronicles 3:4; selectable dispute (`ft-ulam-height`). Steps are extrapolated.

### 1.10 The side chambers
*Where you are: the south side of the house.*
`tool: go_to(place="first-chambers")`
`tool: drift(yaw=12, pitch=1, duration=22)`

> Wrapping the north, west, and south sides of the sanctuary are three storeys of narrow side rooms.
> Each storey is a cubit wider than the one beneath it because the exterior wall steps back at every
> floor, letting the cedar ceiling beams rest on stone ledges without cutting holes into the
> sanctuary walls. A single doorway on the south leads inside, with winding stairs climbing between
> floors. David's dedicated treasuries were stored in rooms like these, though what sits inside each
> chamber here is our own staging.

**Basis:** I Kings 6:5–10, 7:51. Interior furnishings are extrapolated.

### 1.11 Cedar and gold
*Where you are: just inside the house.*
`tool: go_to(place="first-heichal")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Inside the doorway, every trace of stonework disappears. The walls are panelled in cedar carved
> with cherubim, palm trees, and open blossoms, and the entire interior, including the ceiling and
> floor, is overlaid in gold. This main hall, forty cubits long, is the Heichal, or the Holy; only
> priests on duty entered it. The carving patterns you see are our visual interpretation of the text.

**Basis:** I Kings 6:15–22, 6:29–30. Carving design is extrapolated.

### 1.12 Menorahs, tables and incense
*Where you are: the middle of the Holy.*
`tool: go_to(place="first-heichal")`
`tool: set_time(hour=16.6, step="evening-lamps", play=true)` — *4:36 pm: late afternoon, when the lamps are lit for the evening and the second incense offering is burned.*
`tool: drift(yaw=16, pitch=0, duration=28)` — *Slow pan across the ten golden menorahs and showbread tables.*

> I've shifted the clock to late afternoon so you can see the room lit the way it worked toward
> dusk. Solomon placed ten golden menorahs along the walls, five to a side, alongside ten golden
> tables, all surrounding the original menorah and showbread table brought from the wilderness
> Tabernacle. The Talmud debates whether only Moses's menorah was lit each evening or all eleven
> burned together. Twelve fresh loaves of showbread sat on the table and were swapped every Sabbath.
> Right between them stands the small golden incense altar, which anchored the day's rhythm inside
> this room: incense was burned here twice daily, once in the morning while the lamps were cleaned
> and trimmed, and again right around this hour as the lamps were lit to burn through the night.

**Basis:** I Kings 7:48–49; II Chronicles 4:7–8; Leviticus 24:5–8; Exodus 30:7–8; Menachot 28b, 99a.

### 1.13 The curtain
*Where you are: before the Holy of Holies.*
`tool: go_to(place="first-devir")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> At the western end of the hall, carved olive-wood doors open onto the innermost chamber, screened
> by a woven curtain of blue, purple, crimson, and fine linen. We've drawn it slightly aside so you
> can look past it without stepping inside.

**Basis:** I Kings 6:31; II Chronicles 3:14.

### 1.14 The Holy of Holies
*Where you are: looking in from the doorway.*
`tool: go_to(place="first-devir")`
`tool: drift(yaw=12, pitch=1, duration=22)`

> Inside that dark cube stand two golden cherubim carved from olive wood, ten cubits tall, their
> outstretched wings spanning the full twenty-cubit width from wall to wall. Directly beneath them
> sits the Ark from Sinai, holding only the two stone tablets. Its carrying poles were long enough
> that their tips pressed visibly against the curtain from behind. We'll stay at the threshold; in
> practice, only the High Priest crossed it, and only on Yom Kippur.

**Basis:** I Kings 6:23–28, 8:6–9; Yoma 54a; Leviticus 16.

### 1.15 The house of the king
*Where you are: south of the courts.*
`tool: go_to(place="first-palace")`
`tool: set_time(hour=11.0, step="people", play=true)` — *11:00 am: clear midday light on the royal palace complex to the south.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Just south of the Temple courts stood Solomon's own palace complex. This pillared cedar hall was
> nicknamed the House of the Forest of Lebanon for its dense rows of timber columns, and Solomon
> hung beaten-gold ceremonial shields along its walls. We've rendered it simply, and the shield
> placement is a guess.

**Basis:** I Kings 7:2–3, 10:16–17. Form and shield placement are extrapolated.

### 1.16 The day it was filled, and the day it burned
*Where you are: back in the court, facing the house.*
`tool: go_to(place="first-altar")`
`tool: set_time(hour=20.5, step="night", play=true)` — *8:30 pm: nightfall over the court, with the perpetual altar fire glowing and Levites keeping the night watch.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> When the priests first carried the Ark inside, Kings says a cloud filled the house so thickly that
> they couldn't stand to finish the service. That splendor didn't last untouched for long. Within
> five years of Solomon's death, Pharaoh Shishak raided Jerusalem and stripped the treasuries and
> golden shields, and later kings alternated between repairing the building and raiding it to pay
> tribute. Rabbinic tradition says King Josiah hid the Ark before the end. The Talmud counts four
> hundred and ten years for Solomon's house, while modern historians count slightly fewer. By night
> the altar fire still burned on as you see it now, until the Babylonian army torched the building,
> smashed the bronze Sea and pillars for scrap metal, and hauled them off to Babylon. That day is
> still mourned on the ninth of Av.

**Basis:** I Kings 8:10–11, 14:25–26; II Kings 25:9, 25:13; Yoma 9a; Yoma 52b; Rambam, Beit HaBechirah 4:1; Taanit 4:6; Psalm 134:1 (night watch).

---

## Chapter 2. The house of those who returned

### 2.1 Beginning again
*Where you are: the court, facing the altar.*
`tool: set_period(period="second-temple-early")`
`tool: go_to(place="early-altar")`
`tool: set_time(hour=6.0, step="slaughter-and-blood", play=true)` — *6:00 am: sunrise, echoing Ezra 3:3 when the returnees immediately resumed morning and evening offerings on the rebuilt altar.*
`tool: drift(yaw=-12, pitch=2, duration=22)` — *Slow morning pan across the rebuilt altar court.*

> Roughly fifty years after the destruction, Babylon fell to Persia, and King Cyrus let the exiles
> return and handed back the captured temple vessels. Before a single wall of the sanctuary went up,
> the returnees rebuilt this altar and restarted the morning and evening burnt offerings, beginning
> at daybreak just like this. Ezra describes a bittersweet moment when the house's foundation was
> finally laid: younger people shouted in celebration, while the elderly who still remembered
> Solomon's Temple wept so loudly that you couldn't tell the cheers from the crying.

**Basis:** Ezra 1:7, 3:2–3, 3:11–13. Standard chronology places the destruction in 586 BCE and Cyrus's edict in 538 BCE.

### 2.2 A plainer house
*Where you are: before the house.*
`tool: go_to(place="early-front")`
`tool: set_time(hour=9.5, step="day-offerings", play=true)` — *9:30 am: crisp morning light showing the plain stone-and-timber masonry.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Cyrus's royal charter authorized a building sixty cubits high and sixty wide, framed in three
> courses of heavy stone to one course of timber. Look at how modest it feels compared to what you
> just left. The prophet Haggai spoke right to that disappointment, asking the elders who remembered
> Solomon's gold-lined sanctuary whether this looked like nothing in their eyes. Work finished in
> the sixth year of King Darius, about seventy years after the Babylonian fire. The Talmud counts
> four hundred and twenty years for the Second Temple; historians count nearly six hundred, folding
> Herod's later rebuilding into the same span. Almost everything about the interior layout here is
> projected backward from later Mishnah descriptions, because contemporary sources are scarce.

**Basis:** Ezra 6:3–4, 6:15; Haggai 2:3; Yoma 9a. Historical span: 516 BCE to 70 CE. Interior plan carried back from Mishnah Middot.

### 2.3 What is missing
*Where you are: looking into the Holy of Holies.*
`tool: go_to(place="heichal")`
`tool: drift(yaw=10, pitch=-2, duration=20)` — *Slow framing gaze into the quieter Second Temple interior.*

> Look past the doorway into the Holy of Holies: the Ark is gone, the towering golden cherubim are
> gone, and nothing sits on the floor except an exposed outcrop of bedrock rising about three
> fingers high, known as the Even HaShetiyah, the Foundation Stone. As far as our texts record,
> neither Solomon's bronze Sea nor Yachin and Boaz were ever cast again, and out in the Heichal
> Solomon's ten menorahs and ten tables have shrunk back to a single menorah, a single showbread
> table, and one golden incense altar.

**Basis:** Mishnah Yoma 5:2; Ezra 1:7–11. Silence in the sources about the Sea and pillars is not definitive proof of their absence.

### 2.4 Chambers and gifts
*Where you are: the outer court.*
`tool: go_to(place="early-outer")`
`tool: set_time(hour=10.5, step="day-offerings", play=true)` — *10:30 am: daytime deliveries of wood and tithes into the court storerooms.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Nehemiah writes about a large storeroom here that held grain, wine, oil, frankincense, and temple
> vessels, and about a lottery assigning families fixed days of the year to deliver firewood for the
> altar during daytime hours. Just off to the north stood the Baris, a fortress built to guard the
> Mount, where rulers later kept the High Priest's vestments under lock and key between festivals.
> Because no measurements survive for these rooms or the fortress, their size and layout here are
> our own reconstruction.

**Basis:** Nehemiah 13:5, 10:35; Josephus, Antiquities 15.11.4. Dimensions and locations are extrapolated.

### 2.5 Defiled, and made clean
*Where you are: beside the altar.*
`tool: go_to(place="early-altar")`
`tool: set_time(hour=16.5, step="evening-lamps", play=true)` — *4:30 pm: late afternoon, the hour when the menorah lamps were lit—the signature rite of Chanukah.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> In the second century BCE, Seleucid officers looted the sanctuary and desecrated this altar with
> pagan offerings. When Judah Maccabee and his fighters recaptured the Mount, they tore the defiled
> altar down, stacked its stones in a side chamber until a prophet should arise to rule on them,
> built a fresh altar, and hung golden crowns and shields across the front of the house. Late in the
> afternoon, right at the hour we've moved to, they rekindled the menorah lamps for the night, which
> is where Chanukah begins.

**Basis:** I Maccabees 1, 4; Middot 1:6.

### 2.6 A barrier in the court
*Where you are: by the wooden lattice.*
`tool: go_to(place="early-barrier")`
`tool: set_time(hour=8.3, step="libation-and-song", play=true)` — *8:18 am: the morning libation hour, when the Sukkot water-pouring incident with Alexander Jannaeus took place.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> That low wooden lattice barrier has a violent backstory. During Sukkot, right around this morning
> libation hour when worshippers stood packed into the court holding their palm branches and citrons,
> the Hasmonean king and High Priest Alexander Jannaeus poured the water libation on his own feet
> instead of onto the altar, siding with the Sadducees against the crowd. People pelted him with
> their citrons. He sent soldiers in to cut them down, and afterward put up this wooden partition so
> no non-priest could get close to the altar again.

**Basis:** Josephus, Antiquities 13.13.5; Sukkah 4:9, 48b.

---

## Chapter 3. Herod's house

Far more survives in writing about Herod's Temple than about the earlier buildings, especially in
Mishnah Middot and Tamid. The main walk moves straight from the outer Mount into the sanctuary;
side trips afterward explore the chambers, underground tunnels, and upper storey.

### 3.1 The builder
*Where you are: above the Mount, from the south-east.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="overlook")`
`tool: set_time(hour=6.25, step="inner-altar-and-lamps", play=true)` — *6:15 am: early morning sunlight hitting the white marble and gilded eastern facade.*
`tool: drift(yaw=18, pitch=-4, duration=30)` — *Sweeping aerial sunrise pan across Herod's Temple Mount.*

> Notice how the early morning sun hits the front of the house from behind us. In the eighteenth
> year of his reign, King Herod dismantled the older Second Temple piece by piece and rebuilt it on
> a monumental scale in white stone and gold. Josephus says the gilded facade reflected the rising
> sun so fiercely that you had to look away, and from a distance the mountain looked snow-capped.
> The rabbis had no love for Herod, yet the Talmud still concedes that whoever hasn't seen Herod's
> building has never seen true architectural beauty. Josephus even preserves a popular legend that
> throughout the years of construction, rain fell only at night so work never stopped during the day.

**Basis:** Josephus, Antiquities 15.11.1, 15.11.7; War 5.5.6; Bava Batra 4a.

### 3.2 The Mount
*Where you are: walking the paving of the Mount.*
`tool: go_to(place="mount")`
`tool: set_time(hour=9.0, step="day-offerings", play=true)` — *9:00 am: busy mid-morning foot traffic circling the Temple Mount.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> By Mishnah Middot's count, the sacred precinct of the Mount formed a square five hundred cubits
> on a side, entered through five gates. Foot traffic followed a simple rule: enter, turn right,
> circle counter-clockwise, and exit on the left. Only someone in mourning, or under a ban, walked
> the opposite way against the stream, so that everyone passing them would stop, ask what had
> happened, and offer comfort. Look over at the eastern outer wall: it's noticeably lower than the
> other three. It was deliberately built low so that the priest preparing the ashes of the red
> heifer over on the Mount of Olives could sight straight across it into the open doorway of the
> sanctuary.

**Basis:** Middot 1:3, 2:1, 2:2, 2:4.

### 3.3 The barrier and the rampart
*Where you are: at the lattice fence.*
`tool: go_to(place="mount")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Just ahead runs the soreg, a low stone-lattice fence marking a strict boundary: past this line,
> neither non-Jews nor anyone ritually impure from contact with the dead could step. Warning plaques
> in Greek and Latin were mounted along it, and two of those actual stone inscriptions have been
> dug up in Jerusalem. Behind the fence lies the Chel, a ten-cubit-wide terrace climbing up twelve
> steps toward the inner gates.

**Basis:** Middot 2:3; Kelim 1:8; Josephus, War 5.5.2; surviving Jerusalem inscriptions.

### 3.4 The Women's Court
*Where you are: the middle of the court.*
`tool: go_to(place="nashim")`
`tool: drift(yaw=12, pitch=1, duration=22)`

> Both men and women gathered in this broad courtyard, called the Women's Court because it was as
> far in as women normally went unless bringing a specific offering. Four roofless rooms anchor the
> corners: one where people finishing a nazirite vow cooked their peace offering and shaved their
> hair, one where priests with physical blemishes spent the daylight hours checking altar firewood
> for worms, one for purifying people recovering from skin afflictions, and one storing oil and wine.
> Along the walls stood thirteen horn-shaped donation chests. Look up at the wooden galleries circling
> the upper walls. Those balconies were added later so that during the crowded all-night celebrations
> of Sukkot, women could watch from above while men danced below.

**Basis:** Middot 2:5; Shekalim 6:1; Sukkah 5:2, 51b.

### 3.5 Fifteen steps
*Where you are: at the foot of the curved steps.*
`tool: go_to(place="levites-rooms")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Fifteen semicircular steps curve up toward the inner gateway, matching the fifteen Songs of
> Ascents in the Book of Psalms, which the Levites sang right here, especially through the nights of
> Sukkot. Tucked underneath the floor of the upper court beside you are the vaults where they stored
> their lyres, harps, and cymbals between services.

**Basis:** Middot 2:5–6.

### 3.6 Nicanor's Gate
*Where you are: in the gateway.*
`tool: go_to(place="nashim")`
`tool: set_time(hour=6.0, step="slaughter-and-blood", play=true)` — *6:00 am: rising sun striking Nicanor's Corinthian bronze doors just after the gates open.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> These bronze doors are Nicanor's Gate. Every other gate around the inner court was eventually
> plated in gold, yet these stayed bare bronze because of the miracle stories tied to Nicanor hauling
> them by sea from Alexandria. The Talmud adds that when the morning sun hit them, the bronze shone
> just like gold anyway. Flanking the gateway are two small chambers: Phinehas's wardrobe room for
> the priestly vestments, and the bakery where the High Priest's twelve daily griddle cakes were
> prepared, half offered right after the morning lamb and half toward late afternoon.

**Basis:** Middot 1:4, 2:3; Yoma 3:10, 38a; Leviticus 6:13; Tamid 4:3.

### 3.7 The priests' court
*Where you are: by the Levites' platform.*
`tool: go_to(place="duchan")`
`tool: set_time(hour=8.3, step="libation-and-song", play=true)` — *8:18 am: the Levites standing on the Duchan singing the morning psalm.*
`tool: drift(yaw=-14, pitch=2, duration=22)` — *Slow pan across the Levites' Duchan platform.*

> Past Nicanor's Gate, an eleven-cubit strip called the Court of Israelites was as far in as
> laypeople stepped unless leaning hands on an offering or slaughtering it. Just ahead, a step and
> a three-tier platform called the Duchan separate the Israelites from the priests' court. I've
> jumped the clock to about eight-twenty so you can see and hear the Levites actually standing on
> it, singing the psalm of the day while the morning wine libation is poured. Whether that raised
> step existed at all is one of the Mishnah's classic disputes; you can toggle it under Shittot.

**Basis:** Middot 2:6; Tamid 7:3–4; selectable dispute (`duchan`).

### 3.8 The altar
*Where you are: in the priests' court, at the south-east corner of the altar.*
`tool: go_to(place="altar-south-east")`
`tool: set_time(hour=9.0, step="day-offerings", play=true)` — *9:00 am: full daylight on the whitewashed stone altar and red dividing line during peak daytime sacrifices.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Unlike Solomon's bronze structure, the Second Temple altar was built of whole, unquarried stones
> that had never been touched by an iron tool. As the Mishnah puts it, iron is made to shorten
> human life while the altar is made to lengthen it. Twice a year, before Pesach and Sukkot, the
> stonework was freshly whitewashed. Look for the red line painted around the middle: priests used
> it to tell whether a particular offering's blood belonged on the upper half or the lower half. The
> long ramp to the south was kept strewn with salt so bare feet wouldn't slip on wet stone, and a
> narrow air gap separated the top of the ramp from the altar body, so priests tossed the limbs
> across into the fire, which had been stacked fresh before dawn and kept burning all night.

**Basis:** Middot 3:1, 3:4; Eruvin 10:14; Zevachim 62b; Rambam, Beit HaBechirah 2:13. Altar north-south position is a selectable dispute (`altar-position`).

### 3.9 Where the offerings were prepared
*Where you are: north of the altar.*
`tool: go_to(place="slaughter")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Everything on this north side of the altar is built for strictly daytime work, since sacrificial
> slaughter could only happen between daybreak and sunset. Twenty-four metal rings anchored into the
> pavement held the animals' necks steady. Right behind them stand low stone pillars topped with
> cedar blocks and iron hooks for hanging and skinning, beside marble tables where the meat was
> rinsed and portioned. The Mishnah records differing traditions on how the rows of rings were
> arranged, and around mid-morning like this the whole north side ran like a busy workshop.

**Basis:** Middot 3:5, 5:2; Zevachim 5:1; Megillah 2:5 (daytime slaughter).

### 3.10 The laver
*Where you are: between the altar and the porch.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=4.05, step="torch-patrol", play=true)` — *4:03 am: pre-dawn darkness, just before the first priest hoists Ben Katin's wheel to wash for the ash-lifting.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> I've turned the clock back before dawn because this bronze basin, the kiyor, marks the real start
> of the Temple's workday. Water left sitting in a sacred vessel overnight became ritually invalid
> at dawn, so a craftsman named Ben Katin invented a crank-and-wheel mechanism to submerge the basin
> into a cistern each night and hoist it back up before sunrise, along with twelve spouts so twelve
> priests could wash hands and feet simultaneously. In the dark, quiet court right around four in the
> morning, the creaking of that wheel was the signal to everyone else that the day's service had
> begun.

**Basis:** Exodus 30:19–21; Yoma 3:10, 37a; Tamid 1:4; Zevachim 2:1 (overnight disqualification / linah).

### 3.11 The porch
*Where you are: climbing the twelve steps.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=6.0, step="slaughter-and-blood", play=true)` — *6:00 am: sunrise striking Queen Helene's golden lamp above the doorway.*
`tool: drift(yaw=8, pitch=14, duration=24)` — *Slow upward tilt toward Queen Helene's golden chandelier above the 100-cubit facade.*

> Jump ahead to six in the morning, right at sunrise, and look up above the entrance. Herod raised
> the facade of the Ulam to a full hundred cubits high by a hundred wide, with an open portal and no
> outer doors. A massive golden grapevine climbed the doorway, growing heavier over the years as
> visitors donated a single gold leaf or cluster of grapes. Hanging right above the entrance is Queen
> Helene of Adiabene's golden chandelier. At this exact moment of sunrise, the first rays hit it and
> sent a bright flash across Jerusalem, telling people throughout the city that the hour to recite
> the morning Shema had arrived. To either side of the porch, deep wing rooms held the slaughtering
> knives.

**Basis:** Middot 3:7–8, 4:7; Yoma 3:10, 37b. The depth of the twelve steps is a selectable dispute (`ulam-steps`).

### 3.12 The Holy
*Where you are: inside the house.*
`tool: go_to(place="heichal")`
`tool: set_time(hour=16.5, step="evening-lamps", play=true)` — *4:30 pm: late afternoon inside the Heichal, right after afternoon incense as the seven menorah lamps are lit for the night.*
`tool: drift(yaw=-16, pitch=2, duration=30)` — *Slow interior sweep from the menorah across the incense altar to the showbread table.*

> Inside the Heichal, we've moved to half past four in the afternoon, the hour the room came to life
> a second time each day. The menorah stands to your south, the showbread table to your north, and
> the golden incense altar sits slightly east between them. Twice a day, in the early morning and
> late afternoon, a priest entered alone to pour incense onto glowing coals while everyone outside
> stepped back in silence to pray. Because the incense offering was associated with blessing and
> wealth, the lottery for it was restricted to priests who had never won it before. Right after the
> afternoon incense, a priest stepped up onto that three-step stone before the menorah to light the
> lamps to burn until morning. Each dawn he cleaned five lamps first, then the remaining two, keeping
> the western lamp burning through the day as the source flame for the next evening.

**Basis:** Yoma 33b, 26a; Tamid 3:9, 5:2, 6:1–3; Exodus 27:21; selectable dispute (`menorah-branches`).

### 3.13 Two curtains
*Where you are: before the Holy of Holies.*
`tool: go_to(place="heichal")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> In Herod's Temple, no stone wall divided the Holy from the Holy of Holies. Instead, two heavy
> woven curtains hung one cubit apart according to the Sages, though Rabbi Yose held there was only
> one. The outer curtain was looped back at the southern corner and the inner one at the northern
> corner, forming a narrow dogleg corridor so a priest could slip between them without anyone
> catching a glimpse inside. Beyond them lies only the bare Foundation Stone, visited by the High
> Priest once a year on Yom Kippur.

**Basis:** Yoma 5:1–2; selectable dispute (`parochet`).

### 3.14 Where to go from here
*Where you are: at the foot of the porch steps, looking back at the altar.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=17.5, step="going-home", play=true)` — *5:30 pm: late afternoon light over the court as the day's crowd leaves.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> That takes you straight down the central axis of Herod's Temple. From here you can branch off into
> the side trips to see the guardrooms, the Sanhedrin's hall, the underground immersion tunnels, and
> the upper storey over the sanctuary. Or head straight into Chapter 4, where we'll hand control to
> the clock and follow a single weekday from the middle of the night all the way back to nightfall.

**Basis:** None needed.

---

## Side trips in Herod's house

Each side trip can be visited independently or skipped without losing the main thread.

**The chambers**

### S1 A stone that was different
*Where you are: inside the chamber of wood.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="wood")`
`tool: set_time(hour=10.0, step="day-offerings", play=true)` — *10:00 am: bright daylight, when blemished priests sat here inspecting firewood for worms.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> On ordinary mornings and afternoons, blemished priests sat in this corner chamber sorting firewood
> by daylight to catch worm-eaten logs before they reached the altar. One priest working here
> noticed a single paving stone that didn't match the rest of the floor. Before he could finish
> telling a colleague what he had spotted, he collapsed and died, and the story spread that the lost
> Ark lay hidden directly underneath. The Rambam tells a different tradition: that Solomon built a
> deep, winding vault specifically for the Ark and King Josiah sealed it away there before the
> Babylonian conquest. Which slab is odd here is our own visual touch.

**Basis:** Shekalim 6:1–2; Yoma 54a; Middot 2:5; Rambam, Beit HaBechirah 4:1.

### S2 The House of the Hearth
*Where you are: under the dome.*
`tool: go_to(place="hearth")`
`tool: set_time(hour=1.0, step="asleep", play=true)` — *1:00 am: dead of night, with the hearth fire burning and priests sleeping on the ledges and floor.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> You really want to see Beit HaMoked, the House of the Hearth, at night, so we've set the clock to
> one in the morning. This domed stone hall was the priestly dormitory for the family on duty. Older
> priests slept on the raised stone ledges along the wall, younger ones on the floor, everyone in
> ordinary street clothes with their linen service garments folded as pillows. A hearth fire burned
> in the middle to take the chill off the Jerusalem night. Right over there, a marble slab with a
> ring hides the chain holding the courtyard keys: after evening lockup, the priest in charge hooked
> the keys underneath, spread his cloak over the slab, and slept right on top of it while a Levite
> slept outside the door.

**Basis:** Tamid 1:1; Middot 1:8–9.

### S3 The Chamber of the Spark
*Where you are: up in the Chamber of the Spark.*
`tool: go_to(place="spark")`
`tool: set_time(hour=20.0, step="night-watch", play=true)` — *8:00 pm: nightfall, with the priestly night watch stationed above the northern gate.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Keeping the clock after dark brings us up to Beit HaNitzotz, the Chamber of the Spark, an upper
> guardroom perched directly over one of the northern courtyard gates. Priests kept night watch at
> only three posts in the whole complex, and this was one of them: young priests stood guard up here
> while Levites watched the gate below, with a ready source of fire kept burning inside. The stair
> we climbed is our own reconstruction.

**Basis:** Middot 1:1, 1:5; Tamid 1:1; Yoma 19a. Stair geometry is extrapolated.

### S4 The incense makers
*Where you are: up in the Chamber of Avtinas.*
`tool: go_to(place="avtinas")`
`tool: set_time(hour=20.5, step="night-watch", play=true)` — *8:30 pm: night watch on duty in the upper southern chamber.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Across on the south wall, Beit Avtinas was another of the three priestly night-watch posts. By day
> it served as the workshop of the Avtinas family, who blended the eleven-spice incense formula for
> the golden altar. They guarded their secret technique, especially the herb that made the smoke rise
> in a straight column, and refused to train outsiders, for which the Mishnah remembers them with
> sharp criticism. On the night before Yom Kippur, this is also where the elders brought the High
> Priest to take his oath. The worktables and stairs here are our own staging.

**Basis:** Yoma 3:11, 38a, 19a; Middot 1:1. Furnishings and stairs are extrapolated.

### S5 Salt, hides and washing
*Where you are: the northern or southern chambers.*
`tool: go_to(place="gazit")`
`tool: set_time(hour=10.5, step="day-offerings", play=true)` — *10:30 am: mid-morning daytime sacrifice processing.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Back in mid-morning light, these three adjacent chambers handled the practical side of the day's
> sacrifices. One stored bulk salt, since every offering had to be salted. The Chamber of Parvah was
> where hides were salted down before being divided among the day's priests, and the Rinsing Chamber
> was where internal organs were washed clean. A winding staircase climbs from the Rinsing Chamber
> up to Parvah's roof. Notice that our printed Mishnah places this trio on the north side while the
> Talmud puts them on the south; you can flip their sides in the Shittot menu.

**Basis:** Middot 5:3; Yoma 19a; selectable dispute (`lishkot-sides`).

### S6 The bath on the roof
*Where you are: on the roof of Parvah.*
`tool: go_to(place="parvah-roof")`
`tool: set_time(hour=6.5, step="flay-and-divide", play=true)` — *6:30 am: early morning light on the rooftop mikveh used throughout Yom Kippur.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Up on the roof of the Chamber of Parvah sits a private immersion bath, fed by water drawn from the
> court's cisterns. For three hundred and sixty-four days a year it sat unused. On Yom Kippur, from
> dawn until dusk, the High Priest climbed up here four separate times to immerse behind a linen
> screen whenever he switched between his golden vestments and his plain white linen ones.

**Basis:** Middot 5:3; Yoma 3:3, 3:6.

### S7 Water, wood and judgement
*Where you are: the three chambers opposite.*
`tool: go_to(place="gazit")`
`tool: set_time(hour=10.5, step="day-offerings", play=true)` — *10:30 am: daytime session of the Great Sanhedrin, which sat between the morning and afternoon Tamid.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Across the court sit three more rooms, whose north-south placement is part of that same Mishnah
> versus Talmud disagreement. One housed a wheel drawing water from the Golah cistern for the whole
> precinct; next to it was the Chamber of Wood, whose purpose even one Mishnah sage admitted he had
> forgotten while another identified it as the High Priest's private quarters. And here is Lishkat
> HaGazit, the Chamber of Hewn Stone. Its workday followed the Temple clock: before dawn, the
> priests gathered here to draw lots and later returned around quarter to seven to recite the Shema.
> Then, from the morning lamb until the afternoon lamb, the seventy-one judges of the Great
> Sanhedrin convened in a semicircle so every judge could see the faces of the others, ruling on
> national law and vetting priests' lineages for service.

**Basis:** Middot 5:4; Yoma 1:1, 19a; Tamid 3:1, 5:1; Sanhedrin 4:3, 88b (Sanhedrin hours); Rambam, Beit HaBechirah 5:17.

### S8 Giving in secret
*Where you are: in the two small rooms of gifts.*
`tool: go_to(place="gifts")`
`tool: set_time(hour=11.0, step="day-offerings", play=true)` — *11:00 am: quiet late-morning daytime access.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Tucked off the court were two modest donation rooms. The Chamber of Secrets was built for
> anonymous charity: pious donors slipped coins inside when no one was looking, and respectable
> families who had fallen into poverty drew support from it just as privately. Next to it stood the
> Chamber of Vessels, where anyone wanting to donate a dish or utensil simply dropped it off, and
> temple treasurers sorted out every thirty days what could be used in the service and what should
> be sold for building upkeep. No source records where these two rooms stood, so their placement
> here is a guess.

**Basis:** Shekalim 5:6. Room locations are extrapolated.

### S9 The half shekels
*Where you are: in the shekel chamber.*
`tool: go_to(place="treasury")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Every spring, adult Jewish men contributed a half-shekel coin to fund the year's communal
> offerings, and the money accumulated in this treasury chamber. Three times a year, before Pesach,
> Shavuot, and Sukkot, an official entered to scoop funds into three huge baskets labelled alef,
> bet, and gimel. To silence any suspicion of theft, he went in barefoot, wearing no hemmed cloak,
> phylacteries, or anything else that could hide a coin, and people talked to him the whole time he
> was inside so he couldn't even tuck a coin into his mouth. Again, the room's exact spot is unknown.

**Basis:** Shekalim 3:1–2. Room location is extrapolated.

**Underground**

### S10 The way underground
*Where you are: going down from the north-western chamber.*
`tool: go_to(place="immersion")`
`tool: set_time(hour=3.5, step="rise-and-first-lot", play=true)` — *3:30 am: pre-dawn darkness, the hour when an impure priest descended the lamp-lit tunnel from the House of the Hearth.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> I've set the clock to half past three in the morning, when this subterranean passage actually saw
> use. If a priest sleeping in the House of the Hearth woke up ritually impure in the middle of the
> night, he couldn't walk across the consecrated courtyard. Instead, he slipped down a staircase in
> the north-west corner into a winding underground corridor lit by oil lamps along both walls. It
> led to a warm mikveh, with a fire burning nearby so he could dry off, and a privy with a simple
> wooden door: if the door was latched, you knew someone was inside. The Talmud notes that cavities
> beneath the courtyard floor were never consecrated as sacred ground. The tunnel layout you're
> walking through is our own plan.

**Basis:** Tamid 1:1; Middot 1:9; Pesachim 86a. Tunnel geometry is extrapolated.

### S11 Out under the rampart
*Where you are: in the passage to the north, under the rampart.*
`tool: go_to(place="chel-passage")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Rabbi Eliezer ben Yaakov records an alternate exit for that same pre-dawn situation: instead of
> waiting back in the hearth room, the impure priest followed a tunnel running underneath the Chel
> rampart and stepped straight out of the Temple Mount through the northern gate, Tadi, a gate the
> Mishnah says served no ordinary public traffic at all. As with the previous tunnel, the exact
> routing is our own reconstruction.

**Basis:** Middot 1:3, 1:9. Routing is extrapolated.

### S12 Under the altar
*Where you are: the south-west corner, by the open slab.*
`tool: go_to(place="shittin")`
`tool: set_time(hour=11.0, step="day-offerings", play=true)` — *11:00 am: clear daytime view into the shittin slab and drainage channel.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Look down by the south-west base of the altar. Two small drains here carried leftover sacrificial
> blood from the day's offerings into a water channel that ran all the way out to the Kidron Valley,
> where local gardeners bought the nutrient-rich runoff for fertilizer. Right beside them sits a
> square marble slab fitted with a ring: lift it, and you can climb down into the shittin, the deep
> cavity beneath the altar that absorbed the morning and afternoon wine and water libations and had
> to be cleared out periodically. In fact, the Mishnah says the entire Temple Mount and its courts
> were built over hollow arches underneath to block ritual impurity from any undiscovered grave deep
> in the earth. The pit's shape and ladder here are our own design.

**Basis:** Middot 3:2–3; Yoma 5:6; Parah 3:3. Pit dimensions and ladder are extrapolated.

### S13 The king's private way
*Where you are: in the passage from the north-western corner.*
`tool: go_to(place="herod-way")`
`tool: set_time(hour=18.5, step="gates-locked", play=true)` — *6:30 pm: dusk, underscoring the covert security corridor between the Antonia fortress and the court.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Josephus mentions one more tunnel, built strictly for royal security: Herod dug a secret
> underground passage connecting his garrison in the Antonia fortress straight to the inner eastern
> gate, topped with a watchtower, so troops could slip into the precinct unseen if unrest broke out
> among the crowds. Its route, tower, and stairs are our own layout.

**Basis:** Josephus, Antiquities 15.11.7. Route, tower, and stairs are extrapolated.

**Around and above the house**

### S14 The thirty-eight cells
*Where you are: on the north side of the house.*
`tool: go_to(place="side-cells")`
`tool: set_time(hour=12.0, step="day-offerings", play=true)` — *12:00 pm: high midday light along the exterior chambers.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Just as in Solomon's house, Herod's sanctuary was buttressed by three storeys of small storage
> cells, thirty-eight in total: fifteen along the north wall, fifteen along the south, and eight
> across the west. Each cell had doors connecting to its left and right neighbours and a trapdoor
> opening into the cell above, though the Mishnah never tells us what was stored in them.

**Basis:** Middot 4:3–4, 4:7.

### S15 The winding way
*Where you are: at the foot of the ramp in the north-east corner.*
`tool: go_to(place="winding-way")`
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Starting here at the north-east corner of the sanctuary, a long enclosed ramp called the mesibah
> climbs along the north flank, turns south across the back western wall, and runs east along the
> south side all the way up to the door of the upper storey. Its slope here is our own calculation
> from the building's height.

**Basis:** Middot 4:5. Slope is extrapolated.

### S16 Above the Holy of Holies
*Where you are: in the upper chamber.*
`tool: go_to(place="upper-chamber")`
`tool: drift(yaw=12, pitch=1, duration=22)`

> Directly above the Heichal and the Holy of Holies sits this cavernous upper chamber, with a line
> of pegs or beams marking where the outer hall ends and the inner sanctum begins below. Notice the
> hatches set into the floor. Whenever plaster or gold leaf needed repair downstairs, which was
> always done in full daylight, craftsmen were lowered through these trapdoors inside closed wooden
> crates open only on one side, so they could work on the wall in front of them without gazing
> around the Holy of Holies. Even entry up here was tightly restricted: the Talmud cites opinions
> ranging from twice in seven years to once every fifty.

**Basis:** Middot 4:5; Pesachim 86a.

---

## Chapter 4. A day in the Temple

This chapter follows the exact daily timeline in `model/service.yaml`. Each stop sets the clock to
the corresponding service step so the sun, lamps, ambient sounds, and priests' movements match what
is described.

### 4.1 Asleep round the fire
*Where you are: in the House of the Hearth.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="hearth")`
`tool: set_time(hour=1.0, step="asleep", play=true)` — *1:00 am: priests asleep round the hearth fire.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> We're starting a single ordinary weekday at one in the morning, back inside the House of the
> Hearth. The priests assigned to today's shift are asleep around the fire: elders on the stone
> benches, younger men on the pavement, with their folded linen vestments tucked under their heads
> and the court keys locked beneath that marble slab. It's quiet for now, until the officer in charge
> of the lots arrives at the door before dawn.

**Basis:** Tamid 1:1–2; Middot 1:8–9.

### 4.2 The ash is lifted
*Where you are: in the dark court, looking up the ramp.*
`tool: go_to(place="altar-south-east")`
`tool: set_time(hour=4.1, step="terumat-hadeshen", play=true)` — *4:06 am: pre-dawn darkness; the lone priest climbs the ramp by firelight to lift the first pan of ash.*
`tool: drift(yaw=12, pitch=6, duration=26)` — *Slow tilt up the firelit altar ramp in the pre-dawn dark.*

> Just after four in the morning, the officer has knocked, the door is open, and priests hoping to
> win the first task have already gone down to immerse and put on their vestments. After the first
> lottery, the winner climbs the ramp alone without carrying a torch; the glow of the altar fire is
> his only light. He scoops a silver panful of glowing ash from the heart of the coals, carries it
> down, and sets it beside the eastern base of the ramp. Originally there was no lottery at all:
> priests simply sprinted up the ramp to see who got there first, until one priest shoved another
> off the edge and broke his leg, forcing the court to institute lots.

**Basis:** Tamid 1:2, 1:4; Yoma 2:1–2.

### 4.3 Is the east alight?
*Where you are: in the court, facing east.*
`tool: go_to(place="court")`
`tool: set_time(hour=5.4, step="dawn-watch", play=true)` — *5:24 am: first gray pre-dawn light; lookout scanning the eastern horizon.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> By five-twenty-five, a second lottery has assigned thirteen separate tasks for the morning
> service. None of the sacrificial work can start before true dawn, so the supervisor sends a lookout
> up to a high vantage point to watch the eastern sky. "Barkai!" he calls down, meaning the morning
> light has broken. In Matya ben Shmuel's wording, they call back up to check: "Has the whole east
> lit up as far as Hebron?" Once he confirms it, the morning shifts into gear: ninety-three silver
> and gold vessels are carried out from the chamber of utensils, and the morning lamb is given a
> drink from a golden cup so its hide will come off cleanly.

**Basis:** Yoma 2:3, 3:1; Tamid 3:1–4.

### 4.4 The doors open
*Where you are: before the great doors of the house.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=5.8, step="gates-open", play=true)` — *5:48 am: the Great Gate swings open just before sunrise, cueing the morning slaughter at 6:00 am.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Quarter to six, and the massive doors of the sanctuary swing open. According to the Mishnah, their
> booming creak carried all the way to Jericho, along with the crier's announcements, the cymbals,
> and the Levites' singing. That sound is the strict legal cue for the slaughterer waiting north of
> the altar to begin; the lamb's blood is caught in a basin and dashed against two opposite corners
> so it splashes all four walls. Simultaneously, two priests enter the freshly opened Heichal: one to
> rake the overnight ash off the golden incense altar, the other to clean and tend five of the
> menorah's seven lamps.

**Basis:** Tamid 3:7–9, 4:1.

### 4.5 Alone with the incense
*Where you are: between the altar and the porch.*
`tool: go_to(place="ulam")`
`tool: pause(seconds=2)` — *Let the court soundscape register before narrating.*
`tool: set_time(hour=7.1, step="firepan-and-magrefa", play=true)` — *7:06 am: the magrefa crashes onto the pavement, clearing the space before the morning incense at 7:18 am.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> After pausing in the Chamber of Hewn Stone around quarter to seven to recite blessings, the Ten
> Commandments, and the Shema, the morning hits its loudest, and then its quietest, moment. Just
> past seven, a priest hurls a heavy ceremonial shovel called the magrefa onto the stone pavement.
> The Mishnah claims the clang was so deafening nobody in Jerusalem could hear someone speaking
> beside them. That racket summons the Levites to their posts, alerts the priests, and clears the
> space between the porch and the altar.

`tool: set_time(hour=7.3, step="incense", play=true)` — *7:18 am: everyone withdraws as the lone priest enters the Heichal to offer the morning incense.*

> Inside the Heichal, one priest stands completely alone. He pours the spice mixture onto fresh
> coals from the outer altar, waits for the room to fill with fragrant smoke, bows, and backs out
> toward the steps.

**Basis:** Tamid 5:1–2, 5:6, 6:3.

### 4.6 The blessing
*Where you are: below the porch steps.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=7.6, step="priestly-blessing", play=true)` — *7:36 am: priests gathered on the Ulam steps raising their hands for Birkat Kohanim.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Around seven-thirty-five, the priests who took part in the morning service line up across the
> steps of the porch and lift their hands above their heads to recite the Priestly Blessing: "May the
> Lord bless you and keep you; may He make His face shine upon you and be gracious to you; may He
> lift His face to you and grant you peace." In synagogues outside the Temple, the congregation
> answered Amen after each of the three verses. Here it was delivered as one unbroken blessing, and
> the priests pronounced the four-letter divine Name exactly as it is written.

**Basis:** Numbers 6:24–26; Tamid 7:2; Sotah 7:6.

### 4.7 The song
*Where you are: facing the Levites' platform.*
`tool: go_to(place="duchan")`
`tool: pause(seconds=2)` — *Let the court soundscape register before narrating.*
`tool: set_time(hour=8.3, step="libation-and-song", play=true)` — *8:18 am: wine libation poured on the altar while the Levites sing on the Duchan and trumpets blast.*
`tool: drift(yaw=15, pitch=1, duration=24)` — *Pan along the singing Levites and priests' court.*

> By eight-twenty, the morning lamb's limbs are on the fire and the wine libation is ready to pour.
> The deputy High Priest waves a cloth, Ben Arza strikes the bronze cymbal, and the Levites on the
> platform launch into today's psalm; each day of the week had its own fixed chapter. At each of the
> three pauses in the song, two priests sound silver trumpets and everyone in the courtyard drops to
> the pavement in prostration. Because this lamb was offered on behalf of the entire nation,
> delegations in towns across the country gathered at this exact morning hour to fast, pray, and
> read the Creation story aloud in sync with the service here.

**Basis:** Tamid 7:3–4; Taanit 4:2.

### 4.8 Your own offering
*Where you are: north of the altar, among the people.*
`tool: go_to(place="slaughter")`
`tool: set_time(hour=9.0, step="day-offerings", play=true)` — *9:00 am: the busy midday window for private offerings (9:00 am to 2:30 pm).*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Once the morning public rite finishes around nine, the courtyard opens up for private offerings
> right through midday. Picture arriving yourself, maybe in gratitude after surviving a dangerous
> journey, or to bring a sin offering. You lead your animal in through the crowd, press both hands
> firmly down on its head with all your weight, and speak your confession or prayer. The animal is
> slaughtered right here, and a priest takes over to catch and apply the blood. For a peace offering,
> most of the meat goes right back to you to roast and share with your family in Jerusalem. People
> without money for a sheep or bull could bring two doves, or even a simple handful of flour. As the
> Mishnah reminds us, whether someone brings much or little makes no difference, so long as their
> heart is directed toward heaven.

**Basis:** Leviticus 1:4, 5:7, 5:11; Menachot 9:8, 13:11; Zevachim 3:1, 5:7; Rambam, Maaseh HaKorbanot 3:14.

### 4.9 The second lamb
*Where you are: north of the altar.*
`tool: go_to(place="slaughter")`
`tool: set_time(hour=14.5, step="afternoon-lamb", play=true)` — *2:30 pm: half past the eighth hour, slaughter of the afternoon Tamid.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Two-thirty in the afternoon is half past the eighth hour, since Temple time counts twelve hours
> from sunrise to sunset. The afternoon daily lamb is slaughtered now, and once its blood is dashed,
> no further private offerings may be brought for the rest of the day, with the sole exception of the
> Pesach lamb on the fourteenth of Nisan.

`tool: set_time(hour=15.5, step="afternoon-limbs", play=true)` — *3:30 pm: eleven priests carrying the afternoon limbs and two logs up the ramp.*

> An hour later, at three-thirty, the parts go up the ramp just as they did in the morning, with one
> small change: this morning nine priests carried them up, while this afternoon there are eleven,
> because the last two each carry a heavy log to feed the altar fire through the coming night.

**Basis:** Numbers 28:4; Pesachim 5:1, 58b–59a; Yoma 2:5.

### 4.10 The menorah is lit
*Where you are: inside the Holy.*
`tool: go_to(place="heichal")`
`tool: set_time(hour=16.5, step="evening-lamps", play=true)` — *4:30 pm: afternoon incense finishes and the priest climbs the three-step stone to light the menorah.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Between four and five in the afternoon, the sanctuary wraps up its indoor duties: incense is
> burned on the golden altar a second time at four, and by four-thirty a priest steps up onto the
> three-step stone before the menorah to kindle all seven lamps so they will burn from evening until
> morning. Outside, at five o'clock, the evening wine libation is poured and the Levites sing
> today's psalm one last time before dusk.

**Basis:** Exodus 27:21, 30:7–8; Yoma 3:5; Pesachim 58b; Tamid 3:9.

### 4.11 The gates are locked
*Where you are: in the court, then in the House of the Hearth.*
`tool: go_to(place="hearth")`
`tool: set_time(hour=17.5, step="going-home", play=true)` — *5:30 pm: worshippers backing out of the court, followed by court washing (5:42 pm) and lockup (6:18 pm).*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Around half past five, worshippers begin leaving the courtyard, stepping backward so nobody turns
> their back on the sanctuary, while priests flush the stone pavement clean with water from the
> channel.

`tool: set_time(hour=18.3, step="gates-locked", play=true)` — *6:18 pm: sunset, the courtyard gates bolted and the keys hung under the marble slab.*

> Just past six, as the sun goes down, the great gates are bolted from the inside. Back in the House
> of the Hearth, the priest in charge lifts that marble ring-slab, hooks the keys onto their chain
> underneath, lays his cloak over the stone, and settles in to sleep right on top of it.

**Basis:** Yoma 53a; Middot 1:8–9; Rambam, Beit HaBechirah 7:4.

### 4.12 The night watch
*Where you are: outside the walls, with the guards.*
`tool: go_to(place="mount")`
`tool: set_time(hour=19.5, step="night-watch", play=true)` — *7:30 pm: nightfall, twenty-four guard posts manned and the torch patrol making its rounds.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> By seven-thirty, twenty-four guard stations are manned across the dark complex: three by priests
> and twenty-one by Levites. Through the night, the Captain of the Temple Mount makes unpredictable
> rounds with burning torches carried ahead of him. Any guard who fails to stand and greet him is
> caught asleep: the captain has the right to strike him with his staff and even singe his cloak, so
> people down in Jerusalem hearing shouts from the Mount would say, "Sounds like a Levite caught
> sleeping at his post."

`tool: set_time(hour=22.0, step="altar-by-night", play=true)` — *10:00 pm: late night, the altar fires burning steadily on into the small hours.*

> Up on the altar at ten o'clock, the fats and limbs offered during the day smolder slowly into the
> small hours. In just a few hours the officer will knock on the Hearth door, and the whole cycle
> will start over.

**Basis:** Middot 1:1–2; Leviticus 6:2, 6:6; Berakhot 1:1.

---

## Chapter 5. The year

The 3D scene still shows a regular weekday's people, so here we set the clock to the right hour of
day or night for each festival while walking through what changed on the major dates of the calendar.
Stops 5.5 through 5.10 trace Yom Kippur from start to finish.

### 5.1 Three times a year
*Where you are: in the Women's Court, looking toward the gates.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="nashim")`
`tool: set_time(hour=9.5, step="day-offerings", play=true)` — *9:30 am: bright morning sun over the Women's Court.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Everything you just watched was an ordinary weekday. Three times a year, on Pesach, Shavuot, and
> Sukkot, pilgrims poured into Jerusalem from across the land and the diaspora, packing this open
> courtyard shoulder to shoulder. Pirkei Avot remembers two everyday miracles of those festivals:
> people stood packed tight with no room to move, yet when everyone bowed down, somehow nobody was
> crushed; and despite the crowds, no pilgrim ever had to complain that Jerusalem was too full to
> find a bed for the night.

**Basis:** Deuteronomy 16:16; Avot 5:5.

### 5.2 Pesach
*Where you are: in the court, north of the altar.*
`tool: go_to(place="slaughter")`
`tool: set_time(hour=14.5, step="afternoon-lamb", play=true)` — *2:30 pm: mid-afternoon, when the Pesach slaughter got underway right after the early afternoon Tamid.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> On the afternoon of the fourteenth of Nisan, the eve of Pesach, the afternoon daily lamb was
> pushed an hour earlier so the courtyard could handle tens of thousands of family Passover lambs
> between two-thirty and sundown. Pilgrims filed in three huge shifts. As soon as the first group
> packed the court, the gates swung shut, trumpets blasted, and priests formed bucket-brigade lines
> holding gold and silver bowls with rounded bottoms, deliberately shaped so nobody could set a bowl
> down and let the blood congeal. Full bowls passed swiftly toward the altar while empty ones zipped
> back, all to the sound of Levites singing the Hallel psalms. Once the first shift cleared out, the
> gates opened for the next, and by nightfall roasting ovens were smoking across every neighborhood
> in Jerusalem for the Seder meal.

**Basis:** Pesachim 5:1, 5:5–7, 5:10, chapter 10; Zevachim 5:8.

### 5.3 Shavuot and the first fruits
*Where you are: at the foot of the Mount, where people come up.*
`tool: go_to(place="mount")`
`tool: set_time(hour=7.5, step="priestly-blessing", play=true)` — *7:30 am: crisp early morning as the pilgrim procession climbed the Mount.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Starting at Shavuot and running through the summer harvest, farmers brought their bikkurim, the
> first-ripening fruits of their orchards and fields. Weeks earlier, a grower would spot the first
> budding fig or grape cluster and tie a reed around it to mark it for the Temple. When the time
> came, whole districts met in a regional town, camped overnight in the town square, and marched out
> at dawn behind a flute player and an ox wearing gilded horns and an olive-leaf wreath. Reaching
> Jerusalem in the early morning sun, local artisans stood up from their benches to greet them. Even
> King Agrippa hoisted his own basket onto his shoulder to walk up the Mount. Each farmer recited
> the biblical passage recalling slavery in Egypt and the gift of the land, and when farmers who
> couldn't read Hebrew started staying home out of embarrassment, the court ruled that an official
> would read it aloud word for word for everybody, literate or not.

**Basis:** Bikkurim 1:3, 3:1–8; Deuteronomy 26:1–10.

### 5.4 Sukkot, the nights of joy
*Where you are: in the Women's Court, below the fifteen steps.*
`tool: go_to(place="nashim")`
`tool: set_time(hour=21.0, step="night-watch", play=true)` — *9:00 pm: nightfall in the Women's Court, setting the stage for the all-night Simchat Beit HaShoevah.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> I've shifted the court to nine o'clock at night, because Sukkot's most famous celebration began
> after dark. Four colossal golden lampstands towered over this courtyard; young priests scaled
> ladders with pitchers of oil and wicks twisted from worn-out priestly linen, lighting flames so
> bright that the Mishnah says not a single courtyard in Jerusalem stayed in shadow. Leading scholars
> and elders danced and juggled blazing torches while Levites crowded these fifteen semicircular
> steps with harps, lyres, cymbals, and trumpets, playing straight through the night until two
> priests blew the dawn trumpet signal at cockcrow to head down for the morning water drawing. As
> the Sages put it, anyone who never saw the rejoicing of the water drawing never saw real joy.

**Basis:** Sukkah 4:9, 5:1–4.

### 5.5 Yom Kippur: seven days apart
*Where you are: by the chambers on the side of the court.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="gazit")`
`tool: set_time(hour=9.0, step="day-offerings", play=true)` — *9:00 am: morning rehearsal week before Yom Kippur.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> One week before Yom Kippur, the High Priest moved out of his home and lived in a chamber off this
> court, keeping him ritually pure and completely focused on the one day of the year when every part
> of the Temple service fell on his shoulders alone. Every day, elders of the court sat with him and
> drilled the liturgy: "My lord High Priest, read it aloud yourself. Maybe you've forgotten, or maybe
> you never learned it." On the morning before Yom Kippur, they stood him at the eastern gate and
> paraded bulls, rams, and sheep past him so he would be comfortable handling the animals the next
> day.

**Basis:** Yoma 1:1, 1:3. Which chamber he stayed in is disputed (Yoma 19a).

### 5.6 Yom Kippur: the night
*Where you are: up in the House of Avtinas.*
`tool: go_to(place="avtinas")`
`tool: set_time(hour=2.0, step="asleep", play=true)` — *2:00 am: the middle of Yom Kippur night, keeping the High Priest awake in the upper chamber.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> On Yom Kippur eve they brought him up here to the House of Avtinas and made him swear an oath not
> to alter a single detail of the oral tradition, especially the manner of burning the incense.
> Afterward he turned aside and wept at being suspected, and the elders turned aside and wept for
> having to suspect him. That night he wasn't allowed to sleep a wink. Scholars lectured to him
> through the small hours, and if he wasn't a scholar himself they read him dramatic stories from
> Job, Ezra, and Chronicles. Whenever his head started to drop around two in the morning, young
> priests snapped their fingers in front of his face and told him: "My lord High Priest, get up and
> walk a bit on the cold stone pavement."

**Basis:** Yoma 1:5–7; Yoma 19a.

### 5.7 Yom Kippur: gold and white
*Where you are: on the roof of Parvah.*
`tool: go_to(place="parvah-roof")`
`tool: set_time(hour=6.0, step="slaughter-and-blood", play=true)` — *6:00 am: daybreak on Yom Kippur, the High Priest's morning immersion on Parvah's roof.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> At daybreak, the marathon begins, and every offering of the day has to be performed by the High
> Priest himself. He wears his ornate eight-piece golden vestments for the daily public offerings,
> then strips down to four plain white linen garments for the special atonement rites inside the
> sanctuary. Every change requires a full immersion, five immersions across the day, four of them
> right up here on Parvah's roof behind a privacy sheet of linen. Down in the courtyard afterward,
> he leans both hands on his bull and confesses his own sins and his household's. Each time the
> crowd hears the explicit Name of God spoken aloud, everyone in the court falls to the ground and
> answers, "Blessed be the Name of His glorious kingdom forever and ever."

**Basis:** Yoma 3:3–4, 3:6, 3:8, 6:2, 7:3–4.

### 5.8 Yom Kippur: two goats
*Where you are: in the court, by the altar.*
`tool: go_to(place="altar-south-east")`
`tool: set_time(hour=9.5, step="day-offerings", play=true)` — *9:30 am: mid-morning in the court for the lottery over the two identical goats.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> By mid-morning, two goats matched in height, color, and price stand in the courtyard before him.
> He reaches both hands into a wooden urn and draws two lots: one inscribed "For the Lord," the other
> "For Azazel." The first goat is slated for the altar; around the horns of the second, he ties a
> strip of crimson wool. Later in the day he will press his hands onto that goat's head, confess the
> sins of the entire people over it, and hand it to an escort waiting to lead it out the eastern
> gate and far into the Judean desert.

**Basis:** Leviticus 16:7–10, 16:21; Yoma 3:9, 4:1–2, 6:1–4.

### 5.9 Yom Kippur: behind the curtain
*Where you are: before the two curtains.*
`tool: go_to(place="heichal")`
`tool: set_time(hour=11.5, step="day-offerings", play=true)` — *11:30 am: late morning stillness inside the dim sanctuary.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Around late morning comes the tensest moment of the year. Carrying a firepan of live coals in his
> right hand and a heaped ladle of finely ground incense in his left, dressed only in white linen,
> the High Priest slips between the two curtains from south to north and enters the empty Holy of
> Holies alone. He sets the pan on the Foundation Stone, scoops the incense into his palms, piles it
> onto the coals, and waits until thick smoke fills the entire chamber, only then backing out facing
> the room. Once on this side of the curtain, he offers a brief prayer for a good year, deliberately
> keeping it short so the crowd waiting outside won't panic and think he has died inside.

**Basis:** Leviticus 16:12–13; Yoma 5:1–2. He re-enters with the blood of the bull and goat, and enters a final time near dusk to retrieve the firepan and ladle (Yoma 5:3–4, 7:4).

### 5.10 Yom Kippur: home in peace
*Where you are: at Nicanor's Gate.*
`tool: go_to(place="yisrael")`
`tool: set_time(hour=17.5, step="going-home", play=true)` — *5:30 pm: late afternoon as the Yom Kippur service closes and twilight approaches.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Watchmen stationed along the road to the desert wave white cloths from hilltop to hilltop until
> the relay reaches Jerusalem: the scapegoat has reached the wilderness. In the afternoon, the High
> Priest reads the Yom Kippur passages from a Torah scroll, recites the blessings, completes the
> evening service, and lights the menorah before sunset. After his final immersion he changes back
> into his own clothes, and the crowd walks him all the way home, where he throws a celebratory feast
> for his friends simply because he walked into the Holy of Holies and came back out alive.

**Basis:** Yoma 6:8, 7:1, 7:4.

---

## Chapter 6. The end of the house

### 6.1 The ninth of Av
*Where you are: above the court, looking down.*
`tool: set_period(period="second-temple-herodian")`
`tool: go_to(place="overlook")`
`tool: set_time(hour=17.75, step="washing", play=false)` — *5:45 pm: late afternoon light, the hour when the fire broke out toward evening on the 9th of Av.*
`tool: drift(yaw=-12, pitch=-2, duration=22)`

> I've paused the clock in the late afternoon light, because both the Talmud and Josephus place the
> outbreak of the fire toward evening. In the year 70 CE, Roman legions encircled Jerusalem. On the
> seventeenth of Tammuz, the daily Tamid offering finally stopped after running unbroken for
> centuries. Three weeks later, on the ninth of Av, the same calendar date on which Babylon had
> destroyed Solomon's Temple, a torch flew through a side window and the sanctuary burned through the
> night into the tenth. Roman troops paraded the golden menorah and showbread table through Rome in
> triumph, carved permanently into the stone of the Arch of Titus. Back here, only the massive
> retaining walls of Herod's platform survived, including the Western Wall where Jews have gathered
> to pray ever since.

**Basis:** Taanit 4:6, 29a; Josephus, War 6.2.1, 6.4.5, 7.5.5.

### 6.2 The fox
*Where you are: in the court, facing the house.*
`tool: go_to(place="ulam")`
`tool: set_time(hour=18.25, step="gates-locked", play=false)` — *6:15 pm: quiet twilight facing the closed doors.*
`tool: drift(yaw=12, pitch=-2, duration=22)`

> Years after the destruction, four rabbis climbed back up to the ruins of Mount Moriah and saw a
> fox dart out of the rubble where the Holy of Holies had stood. Three of them broke down crying,
> while Rabbi Akiva began to laugh. When they demanded to know why, he pointed to two biblical
> prophecies: Micah had warned that Zion would be ploughed like a field, and Zechariah had promised
> that elderly men and women would once again sit peacefully in the streets of Jerusalem. "Until I
> saw Micah's prophecy come true with my own eyes," Akiva told them, "I worried that Zechariah's
> might not either. Now that the first has been fulfilled, I know the second will be too." Their
> reply became famous: "Akiva, you have comforted us."

**Basis:** Makkot 24b; Micah 3:12; Zechariah 8:4.

---

## Chapter 7. Yechezkel's vision

### 7.1 A house that was shown
*Where you are: above the eastern gate.*
`tool: set_period(period="third-temple-yechezkel")`
`tool: go_to(place="ez-outside")`
`tool: set_time(hour=6.2, step="morning-lamb", play=true)` — *6:12 am: sunrise over Yechezkel's symmetrical precinct as the morning Sabbath offering begins.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> We finish by stepping out of history into prophecy. Twenty-five years into the Babylonian exile,
> fourteen years after Solomon's Temple burned, the prophet Yechezkel was carried in a vision to a
> very high mountain, where a figure holding a linen cord and a measuring rod walked him wall by
> wall through a future Temple. This building has never been constructed, and classical commentators
> like Rashi, Radak, and the Malbim disagree sharply on how several of its dimensions fit together,
> so what you're looking at is one coherent reading, with the main alternatives available in the
> Shittot menu. We've set the clock to a Sabbath morning just after sunrise.

**Basis:** Ezekiel 40:1–3; selectable disputes (`ez-altar-size`, `ez-altar-ascent`, `ez-gate-cells`).

### 7.2 Gates and outer court
*Where you are: inside the eastern gatehouse.*
`tool: go_to(place="ez-east-gate")`
`tool: set_time(hour=9.0, step="peoples-offerings", play=true)` — *9:00 am: mid-morning Sabbath activity in the outer court and corner kitchens.*
`tool: drift(yaw=12, pitch=1, duration=22)`

> Notice how monumental the gatehouses are here: deep fortified passages flanked by three guard
> cells on each side, with palm trees carved into the jambs. Thirty chambers line the paved
> perimeter of the outer court, and tucked into all four outer corners are dedicated boiling kitchens
> where Levites cook the people's daytime offerings so nobody has to carry sacred meat out into the
> city.

**Basis:** Ezekiel 40:6–19, 46:21–24.

### 7.3 The inner court and the house
*Where you are: before the altar.*
`tool: go_to(place="ez-altar")`
`tool: set_time(hour=11.4, step="table", play=true)` — *11:24 am: midday light on the tiered altar and the sanctuary hall.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Eight steps climb into a square inner court centered squarely on a stepped, receding altar. Its
> width and whether you climb it by steps from the east or a ramp from the south are both disputed
> among the commentators. Step past the altar toward the house and you'll notice how starkly
> different the interior is: Yechezkel never mentions a menorah or an Ark at all. The only piece of
> furniture he describes inside the hall is a wooden altar, about which his guide says simply, "This
> is the table that stands before the Lord."

**Basis:** Ezekiel 40:47, 41:22, 43:13–17.

### 7.4 Coming and going
*Where you are: in the outer court, by the northern gate.*
`tool: set_period(period="third-temple-yechezkel")`
`tool: go_to(place="ez-pavement")`
`tool: set_time(hour=8.3, step="north-south", play=true)` — *8:18 am: Sabbath worshippers flowing straight through from north to south and south to north.*
`tool: drift(yaw=14, pitch=-2, duration=20)` — *Pan across the north-south Sabbath foot traffic.*

> Watch the foot traffic during this morning service. Yechezkel lays down a remarkably specific rule
> for crowd flow on Sabbaths and festivals: anyone who enters through the northern gate has to exit
> through the southern gate, and anyone coming in from the south leaves by the north, so nobody
> turns back out the gate they came through. Even the Nasi, the prince, walks right in among the
> crowd and leaves alongside them.

`tool: pan_to(place="ez-court", duration=2.4)` — *Glide into the inner court beside the altar for the afternoon contrast.*
`tool: set_time(hour=14.5, step="afternoon", play=true)` — *2:30 pm: quiet afternoon; no second daily lamb is described in Yechezkel's text.*

> Now watch what happens when we jump to half past two in the afternoon. In Herod's Temple, this
> hour meant the second daily lamb and a rush of activity. Yechezkel specifies a morning lamb every
> day, but never mentions an afternoon one, so in keeping with the text, our afternoon court stays
> quiet.

**Basis:** Ezekiel 46:9–10, 46:13–15.

### 7.5 The return
*Where you are: looking east from the house.*
`tool: go_to(place="ez-stream")`
`tool: set_time(hour=12.0, step="water", play=true)` — *12:00 pm: midday view of the spring emerging beneath the sanctuary threshold.*
`tool: drift(yaw=-12, pitch=1, duration=22)`

> Earlier in his book, Yechezkel had watched the divine presence depart from Solomon's doomed Temple
> toward the east. Here he sees it return from the east, streaming back in through the eastern gate
> facing the sunrise. From beneath the sanctuary threshold right here, a trickle of water begins
> flowing east, widening mile by mile into a river too deep to ford, lined with trees whose fruit
> never fails and whose leaves bring healing.

`tool: set_time(hour=18.0, step="gate-shut", play=true)` — *6:00 pm: evening, as the inner eastern gate shuts after the Sabbath.*

> And because the divine glory passed through the outer eastern gate, Yechezkel is told it must
> stay permanently closed, while the inner eastern gate opens only on Sabbaths and New Moons, staying
> open through the day until six in the evening, when it swings shut again as you see now.

**Basis:** Ezekiel 10:18–19, 43:1–4, 44:1–2, 46:1–2, 47:1–12.

### 7.6 Before you go
*Where you are: high above the Mount, as the light fades.*
`tool: go_to(place="ez-outside")`
`tool: set_time(hour=17.75, step="gate-shut", play=true)` — *5:45 pm: sunset light fading over the Mount as the tour closes.*
`tool: drift(yaw=12, pitch=-2, duration=22)`

> You've just walked through four versions of one hill: Solomon's cedar-and-gold house, the austere
> building the exiles raised from the ashes, Herod's marble precinct running on its daily clock, and
> Yechezkel's blueprint that has only ever existed on the page. Wherever you're curious about a
> measurement or an opinion, click any structure to inspect the sources behind it, or open the
> Shittot panel to swap rabbinic views and watch the architecture move in real time. Ever since
> Solomon first dedicated this site, people have turned toward Jerusalem to pray. Feel free to stay
> as long as you like, adjust the clock, and explore on your own.

**Basis:** I Kings 8:29–43; Berakhot 4:5 (facing Jerusalem in prayer).

---

## Saying the names

Hebrew and Aramaic terms mapped to vowel-pointed Hebrew (nikkud) for native Fish Audio Drama 3
pronunciation. Captions keep the standard English spelling; these substitutions are applied
automatically before TTS synthesis.

| Word | Said |
|---|---|
| Hanan | חָנָן |
| amah | אַמָּה |
| Yachin, Boaz | יָכִין, בּוֹעַז |
| Ulam | אוּלָם |
| Heichal | הֵיכָל |
| Yom Kippur | יוֹם כִּפּוּר |
| Shishak | שִׁישַׁק |
| Av | אָב |
| Haggai | חַגַּי |
| Even HaShetiyah | אֶבֶן הַשְּׁתִיָּה |
| Chanukah | חֲנוּכָּה |
| Middot | מִדּוֹת |
| Mishnah | מִשְׁנָה |
| soreg | סוֹרֵג |
| Chel | חֵיל |
| Nicanor | נִיקָנוֹר |
| Duchan | דּוּכָן |
| Shittot | שִׁיטוֹת |
| kiyor | כִּיּוֹר |
| Ben Katin | בֶּן קָטִין |
| Shema | שְׁמַע |
| Yose | יוֹסֵי |
| Rambam | רַמְבַּם |
| Beit HaMoked | בֵּית הַמּוֹקֵד |
| Beit HaNitzotz | בֵּית הַנִּיצוֹץ |
| Beit Avtinas | בֵּית אַבְטִינָס |
| Avtinas | אַבְטִינָס |
| Parvah | פַּרְוָה |
| mikveh | מִקְוֶה |
| Golah | גּוֹלָה |
| Lishkat HaGazit | לִשְׁכַּת הַגָּזִית |
| Sanhedrin | סַנְהֶדְרִין |
| alef, bet, gimel | אָלֶף, בֵּית, גִּימֶל |
| Eliezer ben Yaakov | אֱלִיעֶזֶר בֶּן יַעֲקֹב |
| Tadi | טָדִי |
| shittin | שִׁיתִין |
| mesibah | מְסִבָּה |
| Tamid | תָּמִיד |
| Barkai | בַּרְקַאי |
| Matya ben Shmuel | מַתְיָה בֶּן שְׁמוּאֵל |
| magrefa | מַגְרֵפָה |
| Ben Arza | בֶּן אַרְזָא |
| Pesach | פֶּסַח |
| Nisan | נִיסָן |
| Seder | סֵדֶר |
| Shavuot | שָׁבוּעוֹת |
| Sukkot | סֻכּוֹת |
| Pirkei Avot | פִּרְקֵי אָבוֹת |
| Hallel | הַלֵּל |
| bikkurim | בִּכּוּרִים |
| Azazel | עֲזָאזֵל |
| Tammuz | תַּמּוּז |
| Akiva | עֲקִיבָא |
| Yechezkel | יְחֶזְקֵאל |
| Rashi | רַשִׁי |
| Radak | רַדַק |
| Malbim | מַלְבִּים |
| Nasi | נָשִׂיא |
