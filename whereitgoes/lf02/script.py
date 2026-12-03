# Where It Goes, long-form 2: the letter to Santa. One envelope from a kitchen table to the end of the season.
# One entry per shot: (shot id, chapter title or None, [spoken lines]). lfnarr.py times the picture to the voice.
# Numbers are spelled as words for the voice. Every claim has its source in sources.md (narration.md carries the tags).
SHOTS = [
 ("o1", "Who reads Santa's mail?", [
  "A stranger may read this child's letter to Santa.",
  "But first, the U.S. Postal Service opens it, and blacks out the child's last name and address."]),
 ("o2", None, [
  "So who actually reads letters to Santa? And when Christmas is over, where does the paper end up?"]),
 ("o3", None, [
  "Let's follow this one envelope, from a kitchen table to the very end."]),

 ("a1", "The address", [
  "Long before mailboxes, children sent Santa their wishes up the chimney.",
  "Some burned their letters, believing the smoke or the ashes would rise and reach him."]),
 ("a2", None, [
  "By the late eighteen hundreds, families were handing those letters to the mail carrier instead."]),
 ("a3", None, [
  "Our envelope takes that road. A child wrote it at a kitchen table in the United States, with a parent helping."]),
 ("a4", None, [
  "In the U.S., the official program is the Postal Service's Operation Santa.",
  "People can adopt a letter there: pick one, and send the gifts themselves.",
  "Santa's mailing address is one twenty-three Elf Road, North Pole, eight eight eight eight eight."]),
 ("a5", None, [
  "The envelope needs a First-Class stamp and a clear return address, with the apartment number if there is one.",
  "The return address goes on the letter inside, too."]),
 ("a6", None, [
  "So does the child's full name. The last name will never appear online, but without it, the letter cannot join the program."]),
 ("a7", None, [
  "And an envelope that just says Santa, North Pole? It cannot be adopted.",
  "The Postal Service's advice is to send a new one, with the full address."]),
 ("a8", None, [
  "The twenty twenty-six deadline: postmarked by December fifth."]),
 ("a9", None, [
  "One more rule catches parents by surprise: keep it flat.",
  "Glitter, or glued-on macaroni and beads, can stop a letter from being uploaded to the website."]),

 ("m1", "The mailroom", [
  "Here is the legal problem with our envelope: it is addressed to someone the post cannot deliver to."]),
 ("m2", None, [
  "For decades, official policy treated letters with made-up addresses as unmailable.",
  "If they could not go back to the sender, they went to the Dead Letter Office in Washington.",
  "Clerks opened them, and destroyed the ones they could not return."]),
 ("m3", None, [
  "Today, the Postal Service's own manual makes an exception.",
  "A two thousand five revision says the Postal Service, or someone it authorizes, may open, read and answer mail addressed to Santa Claus or the North Pole."]),
 ("m4", None, [
  "And not only Santa. In nineteen seventy-nine, according to the Postal Service's historian, the rules were widened to letters for the Easter Rabbit and Mother Nature."]),
 ("m5", None, [
  "So when our envelope reaches Santa's mailroom, it is sorted, opened and read."]),
 ("m6", None, [
  "Then the personal details are blacked out: the last name, the address, even the name of the child's school or town."]),
 ("m7", None, [
  "If it is accepted, the letter goes up on the program's website under an ID number.",
  "Need does not decide which letters go up. The Postal Service says they are posted at random, and the public chooses."]),
 ("m8", None, [
  "Nothing here is guaranteed. The program says it cannot promise that every letter will be posted.",
  "And a posted letter still has to be chosen."]),

 ("s1", "The stranger", [
  "Say our envelope is one of the lucky ones. The next person to read it is a stranger."]),
 ("s2", None, [
  "In twenty twenty-six, adopters could register from November second, and start choosing letters on November sixteenth."]),
 ("s3", None, [
  "Every adopter has to pass an ID check. Even someone who adopted last year has to be verified again."]),
 ("s4", None, [
  "One person can adopt no more than twenty letters."]),
 ("s5", None, [
  "Letters from one household are posted together, as a family, because, in the program's words, they don't want anyone to think Santa forgot about them.",
  "Companies and groups can adopt a whole family as a team."]),
 ("s6", None, [
  "If an adopter backs out, the letter goes back on the site for someone else."]),
 ("s7", None, [
  "It took the post more than a century to get here.",
  "In nineteen oh seven, the Postmaster General first let postmasters hand Santa letters to charities."]),
 ("s8", None, [
  "After that, Santa letters at the New York Post Office jumped more than thirteen-fold.",
  "Charities did not have time to check them, and the permission was not renewed the next year."]),
 ("s9", None, [
  "Permission returned in nineteen eleven.",
  "The Postal Service dates its program to nineteen twelve, when a Postmaster General's order let postmasters pass Santa letters to responsible institutions, for charity.",
  "In the nineteen forties, the program opened to the public."]),
 ("s10", None, [
  "Since two thousand nine, addresses have been blacked out and letters numbered, so the adopter never sees where the child lives.",
  "Today, adoption happens only online."]),
 ("s11", None, [
  "And there is still a gap. The Postal Service says the letters often outnumber the people willing to adopt them."]),

 ("g1", "The gift", [
  "The stranger decides what to send: one wish from the list, or all of them. Expensive requests are optional."]),
 ("g2", None, [
  "The gifts must be new. Gift cards are fine. Cash and checks are not."]),
 ("g3", None, [
  "The program supplies a printed note from Santa to put inside. It explains the program to the parents, so they know where the gift came from."]),
 ("g4", None, [
  "And the adopter is told to leave their own return address off the box."]),
 ("g5", None, [
  "The stranger can order from the program's online catalog, or carry a box to one of more than nineteen thousand post offices that accept these packages."]),
 ("g6", None, [
  "But there is no address to write on it. The adopter never had one.",
  "Instead, they show a QR code. The clerk scans it, and the shipping label goes on the box, out of the adopter's sight."]),
 ("g7", None, [
  "The adopter pays the postage. For twenty twenty-six, the last day to adopt and ship is December twelfth, to aim for delivery by Christmas."]),
 ("g8", None, [
  "Then the box goes out by Priority Mail or Ground Advantage, to the return address on our envelope."]),
 ("g9", None, [
  "The family is never told the letter was picked. In the program's words: the only way to know is if you receive a gift."]),
 ("g10", None, [
  "And the stranger gets no tracking number, because tracking would show where the child lives.",
  "What they get instead is a status in their account that changes to delivered."]),

 ("n1", "Other North Poles", [
  "Our envelope took the American road. But the address on the front decides who opens a letter to Santa.",
  "Change that address, and the same envelope meets very different readers."]),
 ("n2", None, [
  "In the Postal Service's North Pole postmark program, the reader is the parent.",
  "The parent writes Santa's reply and addresses it to the child, with the return address Santa, North Pole.",
  "That goes inside a bigger envelope, to a postmaster in Anchorage, Alaska."]),
 ("n3", None, [
  "It comes back with a North Pole postmark. In twenty twenty-one, the Postal Service said it receives hundreds of thousands of North Pole postmark requests a year, from around the world.",
  "And the child's own letter rides home in the same envelope."]),
 ("n4", None, [
  "In Santa Claus, Indiana, a real town with its own post office, the readers are volunteers.",
  "The town dates the tradition to nineteen fourteen, when its postmaster began answering children's letters himself."]),
 ("n5", None, [
  "In twenty twenty-two, the volunteers answered more than twenty-three thousand letters."]),
 ("n6", None, [
  "In Canada, Santa has had his own postal code since nineteen eighty-two: H zero H, zero H zero.",
  "Say it out loud: ho, ho, ho."]),
 ("n7", None, [
  "Within Canada, a letter to Santa needs no stamp.",
  "In twenty twenty-two, ten thousand volunteer elves, Canada Post employees and retirees, answered one point four million letters, in more than forty languages and in braille."]),
 ("n8", None, [
  "But in twenty twenty-four, after a month-long strike, Canada Post said Santa would not have time to write back that year."]),
 ("n9", None, [
  "And in Finland, the readers are the elves at Santa Claus' Main Post Office, on the Arctic Circle near Rovaniemi."]),
 ("n10", None, [
  "In twenty twenty-five, Posti, Finland's postal company, said nearly twenty-five million letters from around two hundred countries had reached it over the years.",
  "On the busiest days before Christmas, up to thirty thousand arrive in a single day."]),
 ("n11", None, [
  "Every letter is opened. Only thousands get a reply.",
  "In twenty seventeen, Finland's public broadcaster reported just over ten thousand replies, against about half a million letters a year."]),
 ("n12", None, [
  "And the replies take their time. They have gone out in spring, months after Christmas."]),

 ("e1", "After Christmas", [
  "Back to our envelope. Once the website closes, the season is over.",
  "So where is the paper now?"]),
 ("e2", None, [
  "Operation Santa's answer is short. Adopted or not, the program does not keep any physical letters after the season is over.",
  "Nobody gets theirs back."]),
 ("e3", None, [
  "Finland's Santa letters used to be destroyed too, because there was nowhere to store them.",
  "Then archivists in northern Finland had an idea: Finland's most famous resident deserved an archive of his own."]),
 ("e4", None, [
  "Since nineteen ninety-seven, a small sample of each year's letters has gone to a permanent address: Finland's National Archives."]),
]
