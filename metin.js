// Bütün yazılar tek yerde. Sıra: Somalice | Türkçe | İngilizce. Diğer 5 dil, yazılar kesinleşince eklenecek.
const DILLER = [['so', 'Soomaali'], ['tr', 'Türkçe'], ['en', 'English']];
const METIN = {};
`games|Ciyaaraha|Oyunlar|Games
friend|Saaxiib|Arkadaş|Friend
score|Dhibco|Skor|Score
settings|Dejinta|Ayarlar|Settings
jar|Jar|Jar|Jar
shax|Shax|Shax|Shax
dokuz|Sagaal Dhagax|Dokuz Taş|Nine Men's Morris
satranc|Jees|Satranç|Chess
dama|Dama|Dama|Checkers
continue|Sii wad|Devam et|Continue
yourturn|Waa kaalintaada|Sıra sende|Your turn
theirturn|Waa kaalintiisa|Sıra onda|Their turn
thinking|Wuu fikirayaa|Düşünüyor|Thinking
withfriend|Saaxiib la ciyaar|Arkadaşımla|With a friend
far|Meel fog|Uzakta|Far away
farsub|U dir link ama kood|Link ya da kod gönder|Send a link or code
near|Halkan|Yanımda|Next to me
nearsub|Hal taleefan ku wada ciyaara|Aynı telefonda sırayla|Take turns on this phone
withai|Kombiyuutar la ciyaar|Bilgisayarla|Against the computer
easy|Fudud|Kolay|Easy
mid|Dhexe|Orta|Medium
hard|Adag|Zor|Hard
mypieces|Dhagaxyadayda|Taşım|My pieces
white|Caddaan|Beyaz|White
black|Madow|Siyah|Black
stones|Dhagaxyo|Taş|Stones
sticks|Qoryo|Çubuk|Sticks
random|Nasiib|Rastgele|Random
start|Bilow|Başla|Start
rules|Xeerarka|Kurallar|Rules
must|Cunistu waa qasab|Taş almak zorunlu|You must capture
diag|Geesaha waa loo dhaqaaqi karaa|Çapraz hamle var|Corner moves allowed
howto|Sida loo ciyaaro|Nasıl oynanır?|How to play
howsub|Ku baro taabasho|Dokunarak öğren|Learn by tapping
undo|Ka noqo|Geri al|Undo
hint|Tilmaan|İpucu|Hint
message|Fariin|Mesaj|Message
resign|Is dhiib|Bırak|Resign
computer|Kombiyuutar|Bilgisayar|Computer
me|Aniga|Ben|Me
youwin|Waad guulaysatay!|Kazandın!|You won!
youlose|Waa lagaa badiyay|Kaybettin|You lost
draw|Waa barbaro|Berabere|Draw
wins|ayaa guulaystay|kazandı|won
r_mat|Boqorka waa la qabtay|Şah mat|Checkmate
r_pat|Dhaqaaq ma harin|Pat: hamle kalmadı|Stalemate
r_yok|Dhaqaaq ma harin|Hamle kalmadı|No moves left
r_az|Dhagaxyadii way yaraadeen|Taşlar yetmiyor|Not enough pieces
r_uzun|Waqti dheer wax lama cunin|Uzun süre taş alınmadı|No captures for a long time
r_tekrar|Isla meel saddex jeer|Aynı konum üç kez oldu|Same position three times
r_birak|Waa la is dhiibay|Oyun bırakıldı|Resigned
again|Mar kale|Tekrar oyna|Play again
home|Bogga hore|Ana sayfa|Home
check|Boqorka waa halis|Şah!|Check!
place|Dhig dhagax|Bir taş koy|Place a piece
remove|Ka qaad dhagax|Rakibin bir taşını al|Take one of their pieces
free|Jid u fur|Rakibine yol aç|Open a way for them
chain|Sii wad cunista|Atlamaya devam et|Keep jumping
suresign|Ma hubtaa inaad is dhiibayso?|Oyunu bırakmak istiyor musun?|Do you want to resign?
yes|Haa|Evet|Yes
no|Maya|Hayır|No
promote|Dooro|Seç|Choose
invite|U yeer saaxiib|Arkadaşını çağır|Invite a friend
code|Koodka ciyaarta|Oyun kodu|Game code
codesub|Sheeg koodka ama dir linkiga|Kodu söyle ya da linki gönder|Tell them the code or send the link
whatsapp|Ku dir WhatsApp|WhatsApp ile gönder|Send with WhatsApp
copy|Koobbi linkiga|Linki kopyala|Copy link
copycode|Koobbi koodka|Kodu kopyala|Copy code
codeonly|U sheeg saaxiibkaa. Isna app-ka Garaad ha ku shubto, kadibna Saaxiib ha taabto.|Kodu arkadaşına söyle. O da Garaad'ı kurup Arkadaş sayfasına yazsın.|Tell your friend the code. They open Garaad and type it on the Friend page.
denied|Server-ku ma oggolaan|Sunucu izin vermedi|The server refused
install|Ku shubo sida app|Uygulama olarak yükle|Install as an app
installsub|Android iyo iPhone|Android ve iPhone|Android and iPhone
copied|Waa la koobbiyay|Kopyalandı|Copied
ready|Diyaar|Hazır|Ready
waiting|Saaxiibkaa ayaa la sugayaa|Arkadaşın bekleniyor|Waiting for your friend
noapp|Haddii uusan app lahayn|Uygulaması yoksa|If they have no app
noappsub|Linkiga ayuu taabanayaa, browser-ka ayuu ku ciyaarayaa. iPhone-na wuu ku shaqeeyaa.|Linke dokununca tarayıcıda oynar. iPhone'da da çalışır.|The link opens in their browser. It works on iPhone too.
havecode|Kood ma haysaa?|Kodun var mı?|Have a code?
join|Ku biir|Katıl|Join
badcode|Koodkan lama helin|Bu kod bulunamadı|Code not found
full|Laba qof ayaa horay ugu jira|Bu oyunda zaten iki kişi var|This game already has two players
netoff|Ciyaarta fog wali lama furin|Uzaktan oynama henüz açılmadı|Remote play is not set up yet
offline|Internet ma jiro. Ciyaartu way badbaaday.|İnternet yok. Oyun kayıtlı, bağlanınca sürer.|No internet. Your game is saved.
online|Waa ku xiran tahay|Bağlı|Connected
invitetext|Aan ciyaarno %s! Kood: %c|Haydi %s oynayalım! Kod: %c|Let's play %s! Code: %c
askundo|Saaxiibkaa wuxuu rabaa inuu ka noqdo|Arkadaşın hamlesini geri almak istiyor|Your friend wants to undo
askagain|Saaxiibkaa wuxuu rabaa mar kale|Arkadaşın tekrar oynamak istiyor|Your friend wants to play again
sent|Waa la diray|Gönderildi|Sent
refused|Ma oggolaan|Kabul etmedi|They said no
q0|Asalaamu calaykum|Selamün aleyküm|Hello
q1|Dhaqaaq fiican!|Güzel hamle!|Nice move!
q2|Waan soo noqonayaa|Birazdan dönerim|Back soon
q3|Fadlan dhakhso|Biraz hızlı lütfen|Hurry, please
q4|Haha!|Haha!|Haha!
q5|Nasiib wacan|Bol şans|Good luck
q6|Mahadsanid|Teşekkürler|Thank you
q7|Mar kale aan ciyaarno|Bir daha oynayalım|One more game
played|La ciyaaray|Oynanan|Played
won|Guul|Galibiyet|Won
lost|Laga badiyay|Yenilgi|Lost
drawn|Barbaro|Berabere|Draws
last|Ciyaarihii u dambeeyay|Son oyunlar|Recent games
noscore|Wali ma jirto ciyaar dhammaatay|Henüz biten oyun yok|No finished games yet
name|Magacaaga|Adın|Your name
language|Luqadda|Dil|Language
look|Muuqaalka|Görünüm|Appearance
auto|Otomaatig|Otomatik|Automatic
light|Iftiin|Açık|Light
dark|Madow|Koyu|Dark
big|Far weyn|Büyük yazı|Large text
sound|Dhawaaq|Ses|Sound
color|Midabka|Renk|Color
version|Nooca|Sürüm|Version
nextl|Xiga|Sonraki|Next
right|Sax!|Doğru!|Right!
tryagain|Isku day mar kale|Bir daha dene|Try again
learned|Waad baratay!|Öğrendin!|You've got it!
resume|Ciyaaraha socda|Süren oyunlar|Games in progress
delete|Tirtir|Sil|Delete
back|Dib|Geri|Back
jar1|Dhaqaaqa: hore, gadaal ama dhinac. Taabo dhagaxa, kadib godka madhan.|Hareket: ileri, geri ya da yana, bir çukur. Taşa, sonra boş çukura dokun.|Move one hole: forward, back or sideways. Tap the stone, then the empty hole.
jar2|Ka bood dhagaxa kale si aad u cunto, haddii godka ka dambeeya madhan yahay.|Arkasındaki çukur boşsa rakibin üstünden atla ve onu al.|Jump over a piece to take it, if the hole behind it is empty.
jar3|Safka u dambeeya gaar: waa Dambo. Dambo waxaa cuni kara oo keliya Dambo kale.|Son sıraya ulaş: Dambo olursun. Onu yalnızca başka bir Dambo alabilir.|Reach the last row to become a Dambo. Only another Dambo can take it.
jarw|Cun dhammaan dhagaxyada, ama ku xir si uusan u dhaqaaqin.|Bütün taşları al ya da rakibi hamlesiz bırak.|Take every piece, or leave them no move.
dama1|Dhagaxu wuxuu u dhaqaaqaa hore, gees ahaan.|Taş çapraz olarak bir kare ileri gider.|A piece moves one square diagonally forward.
dama2|Ka bood dhagaxa kale. Haddii aad cuni karto, waa qasab.|Rakibin üstünden atla. Alabiliyorsan almak zorundasın.|Jump over a piece to take it. If you can, you must.
dama3|Safka u dambeeya gaar: gadaalna waad u dhaqaaqi kartaa.|Son sıraya ulaş: taç alır, geri de gidebilirsin.|Reach the last row to get a crown and move backwards too.
damaw|Cun dhammaan dhagaxyada, ama ku xir si uusan u dhaqaaqin.|Bütün taşları al ya da rakibi hamlesiz bırak.|Take every piece, or leave them no move.
dokuz1|Dhig dhagaxyada midba mar. Samee saddex isku xiran.|Taşları sırayla koy. Üçünü yan yana getir.|Place pieces one by one. Make three in a row.
dokuz2|Kadib dhaqaaji hal tallaabo. Saddex kasta wuxuu kuu oggolaanayaa inaad hal dhagax ka qaaddo.|Sonra birer adım kaydır. Her üçlüde rakibin bir taşını alırsın.|Then slide one step. Each three lets you take one piece.
dokuz3|Saddex dhagax markay kuu haraan, meel kasta waad u boodi kartaa.|Üç taşın kalınca istediğin boş yere atlayabilirsin.|With three pieces left you may jump anywhere.
dokuzw|Rakibku markuu laba dhagax yeesho ama uusan dhaqaaqi karin waad guulaysatay.|Rakibin iki taşı kalırsa ya da hamlesi biterse kazanırsın.|Win when they have two pieces left or cannot move.
shax1|Mid kasta wuxuu dhigaa 12 dhagax. Marka la dhigayo waxba lama qaado, laakiin jaraha ugu horreeya waa muhiim.|Herkes 12 taş dizer. Dizerken taş alınmaz, ama ilk üçlüyü (jare) yapan avantajlıdır.|Each side places 12 pieces. Nothing is taken yet, but the first three in a row (jare) matters.
shax2|Marka looxu buuxsamo, qofka jaraha ugu horreeya sameeyay ayaa hal dhagax qaadaya oo bilaabaya. Kadib dhaqaaq oo jar samee.|Tahta dolunca ilk jare'yi yapan rakibinden bir taş alır ve o başlar. Hiç jare yoksa bunu ikinci oyuncu yapar. Sonra kaydır; üçlü yapınca bir taş al.|When the board is full, the one who made the first jare takes one piece and moves first. If nobody made one, the second player does. Then slide; every three takes one piece.
shaxw|Haddii qof ku xirmo, ka kale ayaa jid u furaya. Laba dhagax ayaa u hartay? Waad guulaysatay.|Biri sıkışırsa diğeri ona yol açar. Rakibin iki taşı kalınca kazanırsın.|If someone is stuck, the other must open a way. Win when they have two pieces left.
tdama|Dama Turki|Türk Daması|Turkish Draughts
go|Go|Go|Go
mangala|Mangala|Mangala|Mangala
reversi|Reversi|Reversi|Reversi
dortlu|Afar isku xiran|Dörtlü|Four in a Row
besli|Shan isku xiran|Beş Taş|Five in a Row
hafiza|Xusuus|Hafıza|Memory
sudoku|Sudoku|Sudoku|Sudoku
ikibin|2048|2048|2048
kaydir|Isku hagaaji|Sayı Kaydırma|Sliding Numbers
mind|Maskax|Zekâ|Mind
gold|Jaalle|Sarı|Yellow
red|Guduud|Kırmızı|Red
player1|Ciyaaryahan 1|1. oyuncu|Player 1
player2|Ciyaaryahan 2|2. oyuncu|Player 2
size|Cabbirka looxa|Tahta boyu|Board size
pass|Dhaaf|Pas|Pass
passed|Wuu dhaafay|Pas geçti|Passed
nomove|Dhaqaaq ma jiro, kaalintii way gudubtay|Hamle yok, sıra geçti|No move, turn skipped
againmove|Mar kale ciyaar|Bir daha oyna|Play again now
flipcard|Fur kaar|Kart aç|Turn a card
r_say|Tirada|Sayım|Final count
r_alan|Aagga la xisaabiyay|Alan sayıldı|Territory counted
r_sira|Way isku xirmeen|Sıra tamamlandı|Line completed
r_dolu|Looxu wuu buuxsamay|Tahta doldu|The board is full
r_once|Ayaa ugu horreeyay|Önce o bitirdi|Finished first
solo|Kaligay|Tek başıma|On my own
race|La tartan saaxiib|Arkadaşımla yarış|Race a friend
racesub|Isla xujada, ka hor dhammee|Aynı bulmaca, önce bitiren kazanır|Same puzzle, first to finish wins
erase|Masax|Sil|Erase
note|Qoraal|Not|Notes
goal|Yoolka|Hedef|Goal
moves|Dhaqaaqyo|Hamle|Moves
time|Waqtiga|Süre|Time
best|Ugu fiican|En iyi|Best
solved|Waad dhammaysay!|Bitirdin!|Solved!
stuck|Meel ma harin|Yer kalmadı|No room left
goon|Sii wad|Sürdür|Keep going
newpz|Xujo cusub|Yeni bulmaca|New puzzle
sudokuw|Saf kasta, tiir kasta iyo sanduuq kasta wuxuu leeyahay 1 ilaa 9 hal mar.|Her satırda, sütunda ve 3×3 kutuda 1'den 9'a kadar her sayı bir kez olur.|Every row, column and 3×3 box holds each number from 1 to 9 once.
ikibinw|U jiid dhinac. Laba tiro oo isku mid ah waxay noqdaan hal. Gaar yoolka.|Bir yöne kaydır. Aynı iki sayı birleşir. Hedef sayıya ulaş.|Slide in one direction. Two equal numbers join. Reach the goal.
kaydirw|Taabo tirada u dhow meesha madhan. U kala hormari 1, 2, 3.|Boşluğun yanındaki sayıya dokun. Sayıları 1, 2, 3 diye sırala.|Tap a number beside the gap. Put them in order: 1, 2, 3.
hafizaw|Fur laba kaar. Haddii ay isku mid yihiin adigaa leh, marna mar kale ciyaar.|İki kart aç. Aynıysa senin olur ve bir daha oynarsın. Çok eş bulan kazanır.|Turn two cards. A pair is yours and you play again. Most pairs wins.
tdama1|Dhagaxu hore ama dhinac ayuu u dhaqaaqaa, hal tallaabo.|Taş bir kare ileri ya da yana gider. Çapraz gitmez.|A piece moves one square forward or sideways, never diagonally.
tdama2|Cunistu waa qasab, waana inaad doorato jidka ugu badan.|Almak zorunlu. En çok taş alan yolu seçmelisin.|Capturing is a must, and you must take the most pieces.
tdama3|Safka u dambeeya gaar: waxaad noqonaysaa dama, meel fog baad u socon kartaa.|Son sıraya ulaş: dama olur, düz çizgide istediği kadar gider.|Reach the last row to become a king that moves any distance in a line.
tdamaw|Cun dhammaan dhagaxyada, ama ku xir. Hal iyo hal waa barbaro.|Bütün taşları al ya da rakibi hamlesiz bırak. Birer taş kalırsa berabere.|Take every piece or leave them no move. One piece each is a draw.
reversi1|Dhexda ku qabo dhagxaanta ka kale: way kuu rogmanayaan.|Rakibin taşlarını iki taşının arasında bırak; senin rengine döner.|Trap their pieces between two of yours and they turn to your colour.
reversiw|Haddii aadan dhaqaaq haysan kaalintu way gudubtaa. Ugu badan ayaa guulaysta.|Hamlen yoksa sıra geçer. Sonunda en çok taşı olan kazanır.|With no move your turn is skipped. Most pieces at the end wins.
dortlu1|Taabo tiir: dhagaxu hoos buu u dhacayaa. Afar isku xir.|Bir sütuna dokun, taş aşağı düşer. Dördünü yan yana getir.|Tap a column and the piece drops. Line up four.
dortluw|Afar: jiif, taag ama gees ahaan.|Yatay, dikey ya da çapraz dört taş kazanır.|Four across, down or diagonally wins.
besli1|Dhig dhagax. Shan isku xir ka hor ka kale.|Taş koy. Rakibinden önce beşini yan yana getir.|Place a piece. Line up five before they do.
besliw|Shan ama ka badan: jiif, taag ama gees ahaan.|Yatay, dikey ya da çapraz en az beş taş kazanır.|Five or more across, down or diagonally wins.
mangala1|Taabo god. Dhagaxyada mid mid ayaa loo qaybiyaa. Kan u dambeeya khasnaddaada ku rid: mar kale ciyaar.|Bir kuyuya dokun; taşlar birer birer dağılır. Son taş hazinene düşerse bir daha oynarsın.|Tap a pit; its stones are sown one by one. If the last lands in your store, play again.
mangala2|Dhagaxa u dambeeya god rakib ka dhig tiro labo u qaybsanta: adigaa leh.|Son taş rakibin kuyusunu çift sayı yaparsa oradaki taşlar senin olur.|If the last stone makes a rival pit even, you take all of it.
mangala3|Dhagaxa u dambeeya godkaaga madhan ku rid: kan ka soo horjeeda qaado.|Son taş kendi boş kuyuna düşerse karşı kuyudaki taşları alırsın.|If the last stone lands in your own empty pit, you take the pit opposite.
mangalaw|Qofka dhagaxyadiisu ugu horrayn dhammaadaan wuxuu helaa kuwa ka kale. Ugu badan ayaa guulaysta.|Taşları önce biten, rakibin kalan taşlarını da alır. Hazinesinde en çok taş olan kazanır.|The first to run out takes the rival's remaining stones. The fuller store wins.
go1|Dhig dhagax. Meesha madhan ee ku xiran waa neef. Ka xir neefta ka kale si aad u qabato.|Taşın yanındaki boş noktalar nefesidir. Rakibin son nefesini kapat ve taşı al.|Empty points beside a stone are its breaths. Fill the last one to capture it.
go2|Koox dhan ayaa mar la qabtaa. Xir neefta u dambaysa.|Bitişik taşlar birlikte alınır. Grubun son nefesini kapat.|Joined stones are captured together. Fill the group's last breath.
gow|Aag ku wareeg. Markaad dhammayso taabo Dhaaf. Labada dhaaf kadib waa la xisaabiyaa; cad wuxuu helaa 7,5.|Taşlarınla alan çevir. İşin bitince Pas de. İki pastan sonra taşlar ve alan sayılır; beyaza 7,5 sayı eklenir.|Surround area. When you are done, pass. After two passes stones and area are counted; White gets 7.5 extra.
satranc1|Askarigu hore ayuu u socdaa, gees ayuuna wax ku cunaa. Cun dhagaxa.|Piyon ileri gider, çaprazdan alır. Taşı al.|A pawn moves forward and captures diagonally. Take the piece.
satranc2|Farasku wuxuu u boodaa sida xarafka L. Cun dhagaxa.|At, L harfi gibi zıplar. Taşı al.|A knight jumps in an L shape. Take the piece.
satranc3|Weerar boqorka oo uusan baxsan karin: waa mat. Hal dhaqaaq ku dhammee.|Şah kaçamıyorsa mattır. Tek hamlede bitir.|If the king cannot escape it is mate. Finish in one move.
satrancw|Qabo boqorka ka kale. Lacag la'aan baad ugu laaban kartaa Ka noqo.|Rakibin şahını mat eden kazanır.|Checkmate the king to win.`.split('\n').forEach(l => { const [k, ...v] = l.split('|'); METIN[k] = v; });
METIN.satrancw[0] = 'Qabo boqorka ka kale si aad u guulaysato.';
