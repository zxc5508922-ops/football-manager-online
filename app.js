import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { create3DMatch } from './match3d.js';

const SUPABASE_URL = 'https://ciumqxoapdbrjyfkzikk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_B4Lq3CgbJ6BPJJk_tkrtsQ_ScyugyjV';
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);

let user = null, roomId = null, channel = null, me = null, match3d = null, match3dKey = null;
let isRoomHost = false, selectedPinIndex = 1;

// ฐานข้อมูล 5 ลีกใหญ่ ฤดูกาล 2026/27 (ครบทั้ง 96 ทีม)
const LEAGUE_CLUBS = {
  EPL: [
    ['arsenal', 'Arsenal', 89, 88, 89, 'David Raya', 'William Saliba', 'Gabriel Magalhães', 'Ben White', 'Riccardo Calafiori', 'Declan Rice', 'Martin Ødegaard', 'Mikel Merino', 'Bukayo Saka', 'Viktor Gyökeres', 'Kai Havertz'],
    ['mancity', 'Manchester City', 91, 91, 88, 'Gianluigi Donnarumma', 'Rúben Dias', 'Joško Gvardiol', 'Rico Lewis', 'Marc Guéhi', 'Rodri', 'Phil Foden', 'Tijjani Reijnders', 'Jérémy Doku', 'Erling Haaland', 'Omar Marmoush'],
    ['liverpool', 'Liverpool', 89, 87, 86, 'Alisson Becker', 'Virgil van Dijk', 'Ibrahima Konaté', 'Conor Bradley', 'Milos Kerkez', 'Ryan Gravenberch', 'Alexis Mac Allister', 'Dominik Szoboszlai', 'Mohamed Salah', 'Alexander Isak', 'Cody Gakpo'],
    ['chelsea', 'Chelsea', 86, 86, 84, 'Emiliano Martínez', 'Levi Colwill', 'Wesley Fofana', 'Reece James', 'Malo Gusto', 'Moisés Caicedo', 'Enzo Fernández', 'Cole Palmer', 'Pedro Neto', 'João Pedro', 'Estêvão'],
    ['manutd', 'Manchester United', 83, 84, 82, 'Senne Lammens', 'Lisandro Martínez', 'Matthijs de Ligt', 'Diogo Dalot', 'Patrick Dorgu', 'Manuel Ugarte', 'Bruno Fernandes', 'Kobbie Mainoo', 'Amad Diallo', 'Benjamin Šeško', 'Matheus Cunha'],
    ['tottenham', 'Tottenham Hotspur', 85, 84, 83, 'Guglielmo Vicario', 'Micky van de Ven', 'Cristian Romero', 'Pedro Porro', 'Destiny Udogie', 'João Palhinha', 'James Maddison', 'Lucas Bergvall', 'Dejan Kulusevski', 'Dominic Solanke', 'Brennan Johnson'],
    ['newcastle', 'Newcastle United', 85, 85, 84, 'Nick Pope', 'Sven Botman', 'Dan Burn', 'Tino Livramento', 'Lewis Hall', 'Bruno Guimarães', 'Sandro Tonali', 'Joelinton', 'Anthony Gordon', 'Yoane Wissa', 'Harvey Barnes'],
    ['astonvilla', 'Aston Villa', 84, 85, 83, 'Zion Suzuki', 'Pau Torres', 'Ezri Konsa', 'Matty Cash', 'Ian Maatsen', 'Amadou Onana', 'Youri Tielemans', 'John McGinn', 'Morgan Rogers', 'Ollie Watkins', 'Nicolas Jackson'],
    ['brighton', 'Brighton & Hove Albion', 83, 84, 82, 'Bart Verbruggen', 'Lewis Dunk', 'Jan Paul van Hecke', 'Mats Wieffer', 'Maxim De Cuyper', 'Carlos Baleba', 'Matt O\'Riley', 'Georginio Rutter', 'Kaoru Mitoma', 'Evan Ferguson', 'Yankuba Minteh'],
    ['bournemouth', 'AFC Bournemouth', 82, 82, 81, 'Đorđe Petrović', 'Marcos Senesi', 'Bafodé Diakité', 'Julián Araujo', 'Adrien Truffert', 'Tyler Adams', 'Lewis Cook', 'Alex Scott', 'Marcus Tavernier', 'Evanilson', 'Justin Kluivert'],
    ['brentford', 'Brentford', 82, 81, 80, 'Caoimhín Kelleher', 'Nathan Collins', 'Sepp van den Berg', 'Michael Kayode', 'Rico Henry', 'Vitaly Janelt', 'Mikkel Damsgaard', 'Mathias Jensen', 'Kevin Schade', 'Igor Thiago', 'Dango Ouattara'],
    ['fulham', 'Fulham', 81, 81, 80, 'Bernd Leno', 'Joachim Andersen', 'Calvin Bassey', 'Kenny Tete', 'Antonee Robinson', 'Sander Berge', 'Emile Smith Rowe', 'Andreas Pereira', 'Alex Iwobi', 'Rodrigo Muniz', 'Harry Wilson'],
    ['crystalpalace', 'Crystal Palace', 81, 80, 81, 'Dean Henderson', 'Marc Guéhi', 'Maxence Lacroix', 'Daniel Muñoz', 'Tyrick Mitchell', 'Adam Wharton', 'Daichi Kamada', 'Will Hughes', 'Eberechi Eze', 'Jean-Philippe Mateta', 'Ismaïla Sarr'],
    ['everton', 'Everton', 80, 80, 81, 'Jordan Pickford', 'Jarrad Branthwaite', 'James Tarkowski', 'Jake O\'Brien', 'Vitalii Mykolenko', 'Idrissa Gueye', 'Carlos Alcaraz', 'Tim Iroegbunam', 'Iliman Ndiaye', 'Beto', 'Dwight McNeil'],
    ['nottingham', 'Nottingham Forest', 81, 81, 81, 'Matz Sels', 'Murillo', 'Nikola Milenković', 'Ola Aina', 'Neco Williams', 'Elliot Anderson', 'Morgan Gibbs-White', 'Danilo', 'Callum Hudson-Odoi', 'Chris Wood', 'Anthony Elanga'],
    ['leeds', 'Leeds United', 79, 79, 78, 'Lucas Perri', 'Joe Rodon', 'Pascal Struijk', 'Jayden Bogle', 'Junior Firpo', 'Ethan Ampadu', 'Ao Tanaka', 'Brenden Aaronson', 'Wilfried Gnonto', 'Joël Piroe', 'Daniel James'],
    ['sunderland', 'Sunderland', 78, 78, 78, 'Robin Roefs', 'Daniel Ballard', 'Luke O\'Nien', 'Trai Hume', 'Dennis Cirkin', 'Granit Xhaka', 'Chris Rigg', 'Enzo Le Fée', 'Romaine Mundle', 'Wilson Isidor', 'Brian Brobbey'],
    ['ipswich', 'Ipswich Town', 78, 78, 77, 'Alex Palmer', 'Dara O\'Shea', 'Jacob Greaves', 'Ben Johnson', 'Leif Davis', 'Sam Morsy', 'Jens Cajuste', 'Omari Hutchinson', 'Jack Clarke', 'Liam Delap', 'Jaden Philogene'],
    ['coventry', 'Coventry City', 77, 77, 76, 'Oliver Dovin', 'Bobby Thomas', 'Liam Kitching', 'Milan van Ewijk', 'Jake Bidwell', 'Matt Grimes', 'Jack Rudoni', 'Ben Sheaf', 'Tatsuhiro Sakamoto', 'Ellis Simms', 'Haji Wright'],
    ['hull', 'Hull City', 77, 77, 76, 'Ivor Pandur', 'Charlie Hughes', 'Alfie Jones', 'Lewie Coyle', 'Ryan Giles', 'Steven Alzate', 'Gustavo Puerta', 'Joe Gelhardt', 'Abu Kamara', 'João Pedro', 'Mason Burstow']
  ],
  LALIGA: [
    ['realmadrid', 'Real Madrid', 92, 90, 87, 'Thibaut Courtois', 'Éder Militão', 'Antonio Rüdiger', 'Trent Alexander-Arnold', 'Marc Cucurella', 'Aurélien Tchouaméni', 'Jude Bellingham', 'Federico Valverde', 'Vinícius Júnior', 'Kylian Mbappé', 'Rodrygo'],
    ['barcelona', 'Barcelona', 90, 90, 85, 'Joan García', 'Pau Cubarsí', 'Ronald Araújo', 'Jules Koundé', 'Alejandro Balde', 'Rodri', 'Pedri', 'Gavi', 'Lamine Yamal', 'Robert Lewandowski', 'Raphinha'],
    ['atletico', 'Atlético Madrid', 87, 86, 88, 'Jan Oblak', 'Cristian Romero', 'Robin Le Normand', 'Nahuel Molina', 'Matteo Ruggeri', 'Morten Hjulmand', 'Koke', 'Rodrigo De Paul', 'Álex Baena', 'Julián Álvarez', 'Antoine Griezmann'],
    ['athletic', 'Athletic Club', 84, 84, 84, 'Unai Simón', 'Dani Vivian', 'Aitor Paredes', 'Gorosabel', 'Yuri Berchiche', 'Mikel Jauregizar', 'Oihan Sancet', 'Beñat Prados', 'Nico Williams', 'Gorka Guruzeta', 'Iñaki Williams'],
    ['villarreal', 'Villarreal', 84, 83, 82, 'Luiz Júnior', 'Renato Veiga', 'Juan Foyth', 'Santiago Mouriño', 'Sergi Cardona', 'Pape Gueye', 'Dani Parejo', 'Álex Baena', 'Nicolas Pépé', 'Ayoze Pérez', 'Gerard Moreno'],
    ['realsociedad', 'Real Sociedad', 83, 84, 83, 'Álex Remiro', 'Igor Zubeldia', 'Nayef Aguerd', 'Jon Aramburu', 'Aihen Muñoz', 'Martín Zubimendi', 'Carlos Soler', 'Brais Méndez', 'Takefusa Kubo', 'Mikel Oyarzabal', 'Sheraldo Becker'],
    ['realbetis', 'Real Betis', 82, 83, 81, 'Álvaro Valles', 'Diego Llorente', 'Marc Bartra', 'Héctor Bellerín', 'Romain Perraud', 'Johnny Cardoso', 'Isco', 'Giovani Lo Celso', 'Antony', 'Cucho Hernández', 'Abde Ezzalzouli'],
    ['sevilla', 'Sevilla', 81, 81, 80, 'Ørjan Nyland', 'Loïc Badé', 'Kike Salas', 'José Ángel Carmona', 'Gabriel Suazo', 'Lucien Agoumé', 'Djibril Sow', 'Saúl Ñíguez', 'Dodi Lukebakio', 'Isaac Romero', 'Chidera Ejuke'],
    ['valencia', 'Valencia', 80, 80, 79, 'Giorgi Mamardashvili', 'César Tárrega', 'Cristhian Mosquera', 'Thierry Correia', 'José Gayà', 'Enzo Barrenechea', 'Javi Guerra', 'Pepelu', 'Diego López', 'Hugo Duro', 'Luis Rioja'],
    ['celta', 'Celta Vigo', 80, 80, 79, 'Vicente Guaita', 'Carl Starfelt', 'Marcos Alonso', 'Óscar Mingueza', 'Hugo Álvarez', 'Ilaix Moriba', 'Fran Beltrán', 'Williot Swedberg', 'Iago Aspas', 'Borja Iglesias', 'Alfonso González'],
    ['osasuna', 'Osasuna', 79, 79, 80, 'Sergio Herrera', 'Alejandro Catena', 'Enzo Boyomo', 'Jesús Areso', 'Juan Cruz', 'Lucas Torró', 'Aimar Oroz', 'Jon Moncayola', 'Rubén García', 'Ante Budimir', 'Bryan Zaragoza'],
    ['getafe', 'Getafe', 78, 78, 80, 'David Soria', 'Djené Dakonam', 'Omar Alderete', 'Juan Iglesias', 'Diego Rico', 'Luis Milla', 'Mauro Arambarri', 'Mario Martín', 'Carles Pérez', 'Borja Mayoral', 'Christantus Uche'],
    ['rayo', 'Rayo Vallecano', 78, 79, 78, 'Augusto Batalla', 'Florian Lejeune', 'Abdul Mumin', 'Andrei Rațiu', 'Pep Chavarría', 'Óscar Valentín', 'Unai López', 'Pathé Ciss', 'Isi Palazón', 'Sergio Camello', 'Adri Embarba'],
    ['espanyol', 'Espanyol', 78, 77, 77, 'Joan García', 'Leandro Cabrera', 'Marash Kumbulla', 'Omar El Hilali', 'Carlos Romero', 'Pol Lozano', 'Edu Expósito', 'Álex Král', 'Jofre Carreras', 'Roberto Fernández', 'Javi Puado'],
    ['alaves', 'Alavés', 77, 77, 78, 'Antonio Sivera', 'Abdel Abqar', 'Santiago Mouriño', 'Tenaglia', 'Manu Sánchez', 'Ander Guevara', 'Jon Guridi', 'Carlos Vicente', 'Tomás Conechny', 'Toni Martínez', 'Kike García'],
    ['levante', 'Levante', 77, 76, 76, 'Andrés Fernández', 'Aïssa Mandi', 'Unai Elgezabal', 'Dela', 'Álex Muñoz', 'Jon Ander Olasagasti', 'Pablo Martínez', 'Oriol Rey', 'Carlos Álvarez', 'Iván Romero', 'José Luis Morales'],
    ['elche', 'Elche', 76, 76, 76, 'Matías Dituro', 'Pedro Bigas', 'David Affengruber', 'Álvaro Núñez', 'José Salinas', 'Marc Aguado', 'Aleix Febas', 'Nico Castro', 'Josan', 'Fer Niño', 'Mourad'],
    ['deportivo', 'Deportivo La Coruña', 77, 77, 76, 'Helton Leite', 'Miguel Loureiro', 'Pablo Vázquez', 'Ximo Navarro', 'Rafael Obrador', 'Diego Villares', 'Mario Soriano', 'Charlie Patiño', 'Yeremay Hernández', 'Zakaria Eddahchouri', 'David Mella'],
    ['malaga', 'Málaga', 76, 76, 75, 'Alfonso Herrero', 'Nelson Monte', 'Einar Galilea', 'Carlos Puga', 'Víctor García', 'Ramón Enríquez', 'Luismi Sánchez', 'Dani Lorenzo', 'David Larrubia', 'Chupete', 'Antoñito Cordero'],
    ['racing', 'Racing Santander', 76, 76, 75, 'Jokin Ezkieta', 'Manu Hernando', 'Javi Castro', 'Álvaro Mantilla', 'Saúl García', 'Aritz Aldasoro', 'Iñigo Vicente', 'Pablo Torre', 'Andrés Martín', 'Juan Carlos Arana', 'Marco Sangalli']
  ],
  SERIEA: [
    ['inter', 'Inter', 88, 89, 88, 'Yann Sommer', 'Alessandro Bastoni', 'Francesco Acerbi', 'Denzel Dumfries', 'Federico Dimarco', 'Hakan Çalhanoğlu', 'Nicolò Barella', 'Henrikh Mkhitaryan', 'Curtis Jones', 'Lautaro Martínez', 'Marcus Thuram'],
    ['napoli', 'Napoli', 87, 87, 86, 'Alex Meret', 'Amir Rrahmani', 'Alessandro Buongiorno', 'Giovanni Di Lorenzo', 'Mathías Olivera', 'Stanislav Lobotka', 'Scott McTominay', 'André-Frank Zambo Anguissa', 'Matteo Politano', 'Rasmus Højlund', 'David Neres'],
    ['milan', 'AC Milan', 86, 86, 84, 'Mike Maignan', 'Fikayo Tomori', 'Strahinja Pavlović', 'Emerson Royal', 'Theo Hernández', 'Youssouf Fofana', 'Luka Modrić', 'Tijjani Reijnders', 'Christian Pulisic', 'Santiago Giménez', 'Rafael Leão'],
    ['juventus', 'Juventus', 86, 85, 86, 'Michele Di Gregorio', 'Gleison Bremer', 'Pierre Kalulu', 'Andrea Cambiaso', 'Juan Cabal', 'Khéphren Thuram', 'Manuel Locatelli', 'Teun Koopmeiners', 'Francisco Conceição', 'Nick Woltemade', 'Kenan Yıldız'],
    ['atalanta', 'Atalanta', 85, 85, 83, 'Marco Carnesecchi', 'Giorgio Scalvini', 'Isak Hien', 'Raoul Bellanova', 'Matteo Ruggeri', 'Éderson', 'Marten de Roon', 'Mario Pašalić', 'Charles De Ketelaere', 'Nikola Krstović', 'Ademola Lookman'],
    ['roma', 'Roma', 84, 84, 84, 'Mile Svilar', 'Evan Ndicka', 'Gianluca Mancini', 'Zeki Çelik', 'Angeliño', 'Bryan Cristante', 'Manu Koné', 'Lorenzo Pellegrini', 'Matías Soulé', 'Artem Dovbyk', 'Stephan El Shaarawy'],
    ['lazio', 'Lazio', 83, 83, 82, 'Christos Mandas', 'Mario Gila', 'Alessio Romagnoli', 'Adam Marušić', 'Nuno Tavares', 'Nicolò Rovella', 'Davide Frattesi', 'Matteo Guendouzi', 'Gustav Isaksen', 'Valentín Castellanos', 'Mattia Zaccagni'],
    ['fiorentina', 'Fiorentina', 82, 83, 82, 'David de Gea', 'Pietro Comuzzo', 'Luca Ranieri', 'Dodô', 'Robin Gosens', 'Danilo Cataldi', 'Nicolò Fagioli', 'Albert Guðmundsson', 'Franco Mastantuono', 'Moise Kean', 'Lucas Beltrán'],
    ['bologna', 'Bologna', 81, 82, 81, 'Łukasz Skorupski', 'Sam Beukema', 'Jhon Lucumí', 'Emil Holm', 'Juan Miranda', 'Remo Freuler', 'Lewis Ferguson', 'Giovanni Fabbian', 'Riccardo Orsolini', 'Santiago Castro', 'Dan Ndoye'],
    ['como', 'Como', 80, 81, 79, 'Jean Butez', 'Trevoh Chalobah', 'Jacobo Ramón', 'Yan Couto', 'Alberto Moreno', 'Máximo Perrone', 'Nico Paz', 'Sergi Roberto', 'Assane Diao', 'Anastasios Douvikas', 'Gabriel Strefezza'],
    ['torino', 'Torino', 79, 79, 80, 'Vanja Milinković-Savić', 'Saúl Coco', 'Guillermo Maripán', 'Valentino Lazaro', 'Borna Sosa', 'Samuele Ricci', 'Nikola Vlašić', 'Cesare Casadei', 'Yann Karamoh', 'Giovanni Simeone', 'Che Adams'],
    ['genoa', 'Genoa', 78, 78, 79, 'Nicola Leali', 'Leo Østigård', 'Johan Vásquez', 'Brooke Norton-Cuffy', 'Aarón Martín', 'Morten Frendrup', 'Milan Badelj', 'Ruslan Malinovskyi', 'Junior Messias', 'Andrea Pinamonti', 'Stephan El Shaarawy'],
    ['udinese', 'Udinese', 78, 78, 78, 'Maduka Okoye', 'Jaka Bijol', 'Thomas Kristensen', 'Kingsley Ehizibue', 'Jordan Zemura', 'Jesper Karlström', 'Sandi Lovrić', 'Arthur Atta', 'Florian Thauvin', 'Lorenzo Lucca', 'Nicolò Zaniolo'],
    ['parma', 'Parma', 77, 77, 76, 'Zion Suzuki', 'Enrico Delprato', 'Alessandro Circati', 'Woyo Coulibaly', 'Emanuele Valeri', 'Mandela Keita', 'Adrián Bernabé', 'Simon Sohm', 'Dennis Man', 'El Bilal Touré', 'Matteo Cancellieri'],
    ['cagliari', 'Cagliari', 77, 77, 77, 'Elia Caprile', 'Yerry Mina', 'Sébastien Luperto', 'Gabriele Zappa', 'Tommaso Augello', 'Michel Adopo', 'Harry Winks', 'Gianluca Gaetano', 'Zito Luvumbo', 'Daniel Maldini', 'Roberto Piccoli'],
    ['lecce', 'Lecce', 76, 76, 76, 'Wladimiro Falcone', 'Federico Baschirotto', 'Kialonda Gaspar', 'Frédéric Guilbert', 'Antonino Gallo', 'Ylber Ramadani', 'Lassana Coulibaly', 'Thorir Helgason', 'Santiago Pierotti', 'Nikola Štulić', 'Tete Morente'],
    ['sassuolo', 'Sassuolo', 77, 77, 76, 'Horatiu Moldovan', 'Jay Idzes', 'Martin Erlić', 'Jeremy Toljan', 'Josh Doig', 'Nemanja Matić', 'Kristian Thorstvedt', 'Luca Lipani', 'Domenico Berardi', 'Andrea Pinamonti', 'Armand Laurienté'],
    ['frosinone', 'Frosinone', 76, 75, 75, 'Lorenzo Palmisani', 'Ilario Monterisi', 'Riccardo Marchizza', 'Anthony Oyono', 'Jeremy Oyono', 'Giacomo Calò', 'Luca Mazzitelli', 'Farès Ghedjemis', 'Giuseppe Ambrosino', 'George Bîrligea', 'Kvernadze'],
    ['monza', 'Monza', 76, 76, 76, 'Noel Törnqvist', 'Armando Izzo', 'Danilo D\'Ambrosio', 'Pedro Pereira', 'Georgios Kyriakopoulos', 'Warren Bondo', 'Matteo Pessina', 'Stefano Sensi', 'Patrick Ciurria', 'Dany Mota', 'Milan Đurić'],
    ['venezia', 'Venezia', 76, 76, 75, 'Filip Stanković', 'Jay Idzes', 'Marin Šverko', 'Antonio Candela', 'Francesco Zampano', 'Hans Nicolussi Caviglia', 'Gianluca Busio', 'Alfred Duncan', 'Gaetano Oristanio', 'John Yeboah', 'Joel Pohjanpalo']
  ],
  BUNDESLIGA: [
    ['bayern', 'Bayern Munich', 92, 90, 87, 'Manuel Neuer', 'Dayot Upamecano', 'Kim Min-jae', 'Josip Stanišić', 'Alphonso Davies', 'Joshua Kimmich', 'Jamal Musiala', 'Aleksandar Pavlović', 'Michael Olise', 'Harry Kane', 'Luis Díaz'],
    ['dortmund', 'Borussia Dortmund', 87, 86, 85, 'Gregor Kobel', 'Nico Schlotterbeck', 'Waldemar Anton', 'Yan Couto', 'Ramy Bensebaini', 'Pascal Groß', 'Julian Brandt', 'Felix Nmecha', 'Karim Adeyemi', 'Serhou Guirassy', 'Jamie Gittens'],
    ['leverkusen', 'Bayer Leverkusen', 87, 88, 86, 'Lukáš Hrádecký', 'Jonathan Tah', 'Edmond Tapsoba', 'Jeremie Frimpong', 'Álex Grimaldo', 'Granit Xhaka', 'Florian Wirtz', 'Exequiel Palacios', 'Nathan Tella', 'Patrik Schick', 'Amine Adli'],
    ['leipzig', 'RB Leipzig', 86, 86, 84, 'Péter Gulácsi', 'Willi Orbán', 'Castello Lukeba', 'Lutsharel Geertruida', 'David Raum', 'Amadou Haidara', 'Xavi Simons', 'Kevin Kampl', 'Loïs Openda', 'Benjamin Šeško', 'Antonio Nusa'],
    ['stuttgart', 'VfB Stuttgart', 84, 84, 82, 'Alexander Nübel', 'Julian Chabot', 'Jeff Chabot', 'Josha Vagnoman', 'Maximilian Mittelstädt', 'Angelo Stiller', 'Enzo Millot', 'Atakan Karazor', 'Chris Führich', 'Ermedin Demirović', 'Jamie Leweling'],
    ['frankfurt', 'Eintracht Frankfurt', 83, 83, 82, 'Kevin Trapp', 'Robin Koch', 'Arthur Theate', 'Rasmus Kristensen', 'Niels Nkounkou', 'Hugo Larsson', 'Mario Götze', 'Ellyes Skhiri', 'Ansgar Knauff', 'Omar Marmoush', 'Igor Matanović'],
    ['freiburg', 'SC Freiburg', 81, 81, 81, 'Noah Atubolu', 'Matthias Ginter', 'Philipp Lienhart', 'Lukas Kübler', 'Christian Günter', 'Maximilian Eggestein', 'Vincenzo Grifo', 'Patrick Osterhage', 'Ritsu Doan', 'Michael Gregoritsch', 'Junior Adamu'],
    ['hoffenheim', 'TSG Hoffenheim', 80, 80, 79, 'Oliver Baumann', 'Kevin Akpoguma', 'Stanley Nsoki', 'Pavel Kadeřábek', 'Alexander Prass', 'Anton Stach', 'Tom Bischof', 'Grischa Prömel', 'Andrej Kramarić', 'Haris Tabaković', 'Marius Bülter'],
    ['werder', 'Werder Bremen', 79, 79, 79, 'Michael Zetterer', 'Niklas Stark', 'Marco Friedl', 'Mitchell Weiser', 'Felix Agu', 'Lynen', 'Jens Stage', 'Romano Schmid', 'Marvin Ducksch', 'Keke Topp', 'Justin Njinmah'],
    ['mainz', 'FSV Mainz 05', 79, 79, 79, 'Robin Zentner', 'Moritz Jenz', 'Stefan Bell', 'Anthony Caci', 'Phillipp Mwene', 'Kaishu Sano', 'Nadiem Amiri', 'Dominik Kohr', 'Lee Jae-sung', 'Jonathan Burkardt', 'Paul Nebel'],
    ['augsburg', 'FC Augsburg', 78, 78, 78, 'Nediljko Labrović', 'Jeffrey Gouweleeuw', 'Chrislain Matsima', 'Marius Wolf', 'Dimitris Giannoulis', 'Kristijan Jakić', 'Elvis Rexhbeçaj', 'Arne Maier', 'Ruben Vargas', 'Phillip Tietz', 'Samuel Essende'],
    ['wolfsburg', 'VfL Wolfsburg', 79, 79, 79, 'Kamil Grabara', 'Denis Vavro', 'Sebastiaan Bornauw', 'Kilian Fischer', 'Joakim Mæhle', 'Maximilian Arnold', 'Lovro Majer', 'Aster Vranckx', 'Patrick Wimmer', 'Jonas Wind', 'Mohamed Amoura'],
    ['unionberlin', '1. FC Union Berlin', 78, 78, 79, 'Frederik Rønnow', 'Danilho Doekhi', 'Diogo Leite', 'Christopher Trimmel', 'Tom Rothe', 'Rani Khedira', 'László Bénes', 'Janik Haberer', 'Tim Skarke', 'Jordan', 'Benedict Hollerbach'],
    ['gladbach', 'Borussia Mönchengladbach', 78, 78, 78, 'Moritz Nicolas', 'Nico Elvedi', 'Ko Itakura', 'Joe Scally', 'Luca Netz', 'Julian Weigl', 'Kevin Stöger', 'Rocco Reitz', 'Franck Honorat', 'Tim Kleindienst', 'Alassane Pléa'],
    ['koln', '1. FC Köln', 77, 77, 77, 'Marvin Schwäbe', 'Timo Hübers', 'Dominique Heintz', 'Jan Thielmann', 'Max Finkgräfe', 'Eric Martel', 'Denis Huseinbašić', 'Florian Kainz', 'Linton Maina', 'Tim Lemperle', 'Luca Waldschmidt'],
    ['hamburg', 'Hamburger SV', 77, 77, 76, 'Daniel Heuer Fernandes', 'Dennis Hadžikadunić', 'Guilherme Ramos', 'William Mikelbrencis', 'Miro Muheim', 'Jonas Meffert', 'Ludovit Reis', 'Adam Karabec', 'Jean-Luc Dompé', 'Davie Selke', 'Ransford Königsdörffer'],
    ['schalke', 'Schalke 04', 76, 76, 76, 'Justin Heekeren', 'Marcin Kamiński', 'Tomáš Kalas', 'Taylan Bulut', 'Donny van den Berg', 'Paul Seguin', 'Kenan Karaman', 'Ron Schallenberg', 'Tobias Mohr', 'Moussa Sylla', 'Christopher Antwi-Adjei'],
    ['paderborn', 'SC Paderborn', 76, 76, 75, 'Manuel Riemann', 'Calvin Brackelmann', 'Marcel Hoffmeier', 'Laurin Curda', 'Aaron Zehnter', 'Filip Bilbija', 'Sebastian Klaas', 'Kai Klefisch', 'Raphael Obermair', 'Ilyas Ansah', 'Adriano Grimaldi']
  ],
  LIGUE1: [
    ['psg', 'Paris Saint-Germain', 90, 90, 87, 'Lucas Chevalier', 'Marquinhos', 'Illia Zabarnyi', 'Achraf Hakimi', 'Nuno Mendes', 'Vitinha', 'João Neves', 'Warren Zaïre-Emery', 'Ferran Torres', 'Ousmane Dembélé', 'Bradley Barcola'],
    ['marseille', 'Marseille', 85, 85, 83, 'Gerónimo Rulli', 'Nayef Aguerd', 'Leonardo Balerdi', 'Pol Lirola', 'Quentin Merlin', 'Pierre-Emile Højbjerg', 'Adrien Rabiot', 'Ismaël Koné', 'Mason Greenwood', 'Amine Gouiri', 'Luis Henrique'],
    ['monaco', 'Monaco', 85, 84, 83, 'Lukáš Hrádecký', 'Thilo Kehrer', 'Wilfried Singo', 'Vanderson', 'Caio Henrique', 'Denis Zakaria', 'Lamine Camara', 'Aleksandr Golovin', 'Takumi Minamino', 'Folarin Balogun', 'Eliesse Ben Seghir'],
    ['lyon', 'Lyon', 84, 84, 82, 'Lucas Perri', 'Moussa Niakhaté', 'Duje Ćaleta-Car', 'Ainsley Maitland-Niles', 'Nicolás Tagliafico', 'Nemanja Matić', 'Corentin Tolisso', 'Jordan Veretout', 'Ernest Nuamah', 'Loïs Openda', 'Georges Mikautadze'],
    ['lille', 'Lille', 83, 83, 82, 'Lucas Chevalier', 'Alexsandro', 'Bafodé Diakité', 'Thomas Meunier', 'Gabriel Gudmundsson', 'Benjamin André', 'Angel Gomes', 'Nabil Bentaleb', 'Edon Zhegrova', 'Ethan Mbappé', 'Jonathan David'],
    ['lens', 'Lens', 81, 81, 81, 'Robin Risser', 'Facundo Medina', 'Kevin Danso', 'Ruben Aguilar', 'Deiver Machado', 'Neil El Aynaoui', 'Michaël Cuisance', 'Andy Diouf', 'Florian Thauvin', 'M\'Bala Nzola', 'Thorgan Hazard'],
    ['nice', 'Nice', 81, 81, 80, 'Yehvann Diouf', 'Dante', 'Moïse Bombito', 'Jonathan Clauss', 'Melvin Bard', 'Hicham Boudaoui', 'Tanguy Ndombele', 'Pablo Rosario', 'Nathan Ngoumou', 'Elye Wahi', 'Evann Guessand'],
    ['rennes', 'Rennes', 81, 81, 80, 'Brice Samba', 'Leo Østigård', 'Christopher Wooh', 'Lorenz Assignon', 'Adrien Truffert', 'Valentin Rongier', 'Azor Matusiwa', 'Ludovic Blas', 'Mousa Al-Tamari', 'Arnaud Kalimuendo', 'Amine Gouiri'],
    ['strasbourg', 'Strasbourg', 79, 79, 78, 'Filip Jörgensen', 'Ismaël Doukouré', 'Mamadou Sarr', 'Guéla Doué', 'Diego Moreira', 'Samir El Mourabet', 'Habib Diarra', 'Andrey Santos', 'Dilane Bakwa', 'Martial Godo', 'Emanuel Emegha'],
    ['toulouse', 'Toulouse', 78, 78, 78, 'Guillaume Restes', 'Rasmus Nicolaisen', 'Mark McKenzie', 'Djibril Sidibé', 'Gabriel Suazo', 'Cristian Cásseres Jr.', 'Vincent Sierro', 'Niklas Schmidt', 'Zakaria Aboukhlal', 'Santiago Hidalgo', 'Joshua King'],
    ['brest', 'Brest', 79, 79, 79, 'Marco Bizot', 'Brendan Chardonnet', 'Gautier Lloris', 'Kenny Lala', 'Massadio Haïdara', 'Pierre Lees-Melou', 'Hugo Magnetti', 'Mahdi Camara', 'Romain Del Castillo', 'Ludovic Ajorque', 'Abdallah Sima'],
    ['angers', 'Angers', 76, 76, 76, 'Anthony Lopes', 'Jordan Lefort', 'Cédric Hountondji', 'Carlens Arcus', 'Jacques Ekomié', 'Haris Belkebla', 'Branco van den Boomen', 'Jean-Eudes Aholou', 'Zinedine Ferhat', 'Prosper Peter', 'Esteban Lepaul'],
    ['lehavre', 'Le Havre', 76, 76, 76, 'Arthur Desmas', 'Ayumu Seko', 'Étienne Youté', 'Loïc Nego', 'Christopher Operi', 'Amir Richardson', 'Rassoul Ndiaye', 'Yassine Kechta', 'Josué Casimir', 'Josh Maja', 'André Ayew'],
    ['lorient', 'Lorient', 77, 77, 76, 'Yvon Mvogo', 'Montassar Talbi', 'Darlin Yongwa', 'Gédéon Kalulu', 'Isaak Touré', 'Laurent Abergel', 'Jean-Victor Makengo', 'Julien Ponceau', 'Eli Junior Kroupi', 'Tosin Aiyegun', 'Mohamed Bamba'],
    ['auxerre', 'Auxerre', 77, 77, 77, 'Donovan Léon', 'Jubal', 'Gideon Mensah', 'Ki-Jana Hoever', 'Clément Akpa', 'Elisha Owusu', 'Hamed Traorè', 'Lasso Coulibaly', 'Gaëtan Perrin', 'Thelonius Bair', 'Danny Namaso'],
    ['parisfc', 'Paris FC', 77, 77, 76, 'Kevin Trapp', 'Moustapha Mbow', 'Ousmane Camara', 'Sofiane Alakouch', 'Thibault De Smet', 'Pierre Lees-Melou', 'Maxime Lopez', 'Vincent Marchetti', 'Ilan Kebbal', 'Lassine Sinayoko', 'Jean-Philippe Krasso'],
    ['lemans', 'Le Mans', 75, 75, 75, 'Ewan Hatfout', 'Samuel Yohou', 'Théo Valls', 'Harold Voyer', 'Anthony Ribelin', 'Lucas Bretelle', 'Edwin Quarshie', 'Martin Rossignol', 'Dame Guèye', 'Louis Mafouta', 'Arnold Vula'],
    ['troyes', 'Troyes', 75, 75, 75, 'Zacharie Boucher', 'Adrien Monfray', 'Ismaël Boura', 'Thierno Baldé', 'Tanguy Zoukrou', 'Antoine Mille', 'Xavier Chavalerin', 'Kyliane Dong', 'Rony Lopes', 'Renaud Ripart', 'Rafiki Saïd']
  ]
};

const clubData = {};
for (const [league, list] of Object.entries(LEAGUE_CLUBS)) {
  for (const [id, name, att, mid, def, ...players] of list) {
    clubData[id] = { id, name, league, att, mid, def, players };
  }
}

function populateClubDropdown() {
  const filter = $('leagueFilter').value;
  const select = $('club');
  const prev = select.value;
  select.replaceChildren();

  const leaguesToShow = filter === 'ALL' ? Object.keys(LEAGUE_CLUBS) : [filter];
  for (const lg of leaguesToShow) {
    const group = document.createElement('optgroup');
    group.label = lg;
    for (const item of LEAGUE_CLUBS[lg]) {
      const [id, name, att, mid, def] = item;
      const ovr = Math.round((att + mid + def) / 3);
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = `${name} (OVR ${ovr})`;
      group.append(opt);
    }
    select.append(group);
  }

  if (clubData[prev] && (filter === 'ALL' || clubData[prev].league === filter)) {
    select.value = prev;
  }
  updateLobbyRosterPreview();
}

function updateLobbyRosterPreview() {
  const club = clubData[$('club').value];
  if (!club) return;
  $('clubRosterPreview').textContent =
    `รายชื่อ 11 ตัวจริง ${club.name}: ${club.players.join(', ')}`;
}

$('leagueFilter').onchange = populateClubDropdown;
$('club').onchange = updateLobbyRosterPreview;
populateClubDropdown();

// --- TACTICS, ROLES & SUBSTITUTIONS ---
const roleSlots = {
  GK:  { x: 0.06, y: 0.50 },
  LB:  { x: 0.22, y: 0.16 },
  CB:  { x: 0.20, y: 0.50 },
  RB:  { x: 0.22, y: 0.84 },
  DMF: { x: 0.34, y: 0.50 },
  LMF: { x: 0.46, y: 0.16 },
  CMF: { x: 0.46, y: 0.50 },
  RMF: { x: 0.46, y: 0.84 },
  AMF: { x: 0.59, y: 0.50 },
  LWF: { x: 0.74, y: 0.18 },
  CF:  { x: 0.79, y: 0.50 },
  RWF: { x: 0.74, y: 0.82 }
};

const outfieldRoleChoices = ['CB', 'LB', 'RB', 'DMF', 'CMF', 'AMF', 'LMF', 'RMF', 'LWF', 'CF', 'RWF'];

const formationPresets = {
  '4-4-2': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.46, y: 0.15, role: 'LMF' }, { x: 0.46, y: 0.38, role: 'CMF' }, { x: 0.46, y: 0.62, role: 'CMF' }, { x: 0.46, y: 0.85, role: 'RMF' },
    { x: 0.76, y: 0.36, role: 'CF' }, { x: 0.76, y: 0.64, role: 'CF' }
  ],
  '4-3-3': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.36, y: 0.50, role: 'DMF' }, { x: 0.48, y: 0.30, role: 'CMF' }, { x: 0.48, y: 0.70, role: 'CMF' },
    { x: 0.74, y: 0.18, role: 'LWF' }, { x: 0.80, y: 0.50, role: 'CF' }, { x: 0.74, y: 0.82, role: 'RWF' }
  ],
  '5-3-2': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.24, y: 0.12, role: 'LB' }, { x: 0.19, y: 0.31, role: 'CB' }, { x: 0.18, y: 0.50, role: 'CB' }, { x: 0.19, y: 0.69, role: 'CB' }, { x: 0.24, y: 0.88, role: 'RB' },
    { x: 0.36, y: 0.50, role: 'DMF' }, { x: 0.48, y: 0.32, role: 'CMF' }, { x: 0.48, y: 0.68, role: 'CMF' },
    { x: 0.76, y: 0.36, role: 'CF' }, { x: 0.76, y: 0.64, role: 'CF' }
  ],
  '4-2-3-1': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.35, y: 0.36, role: 'DMF' }, { x: 0.35, y: 0.64, role: 'DMF' },
    { x: 0.54, y: 0.18, role: 'LMF' }, { x: 0.59, y: 0.50, role: 'AMF' }, { x: 0.54, y: 0.82, role: 'RMF' },
    { x: 0.80, y: 0.50, role: 'CF' }
  ],
  '3-2-5': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.20, y: 0.25, role: 'CB' }, { x: 0.18, y: 0.50, role: 'CB' }, { x: 0.20, y: 0.75, role: 'CB' },
    { x: 0.38, y: 0.35, role: 'DMF' }, { x: 0.38, y: 0.65, role: 'DMF' },
    { x: 0.74, y: 0.12, role: 'LWF' }, { x: 0.76, y: 0.31, role: 'CF' }, { x: 0.80, y: 0.50, role: 'CF' }, { x: 0.76, y: 0.69, role: 'CF' }, { x: 0.74, y: 0.88, role: 'RWF' }
  ]
};

const EXTRA_BENCH_POOL = [
  ['Lucas Bergvall', 'CMF'],
  ['Jorrel Hato', 'CB'],
  ['Franco Mastantuono', 'AMF'],
  ['Sverre Nypan', 'CMF'],
  ['Assan Ouédraogo', 'AMF'],
  ['Tom Bischof', 'DMF'],
  ['Max Dowman', 'AMF'],
  ['Emanuel Emegha', 'CF']
];

function buildSquadForClub(clubId) {
  const club = clubData[clubId] || clubData.arsenal;
  const preset = formationPresets['4-4-2'];
  const starters = preset.map((slot, idx) => ({
    name: club.players[idx] || `Player ${idx + 1}`,
    role: slot.role,
    x: slot.x,
    y: slot.y
  }));
  const bench = EXTRA_BENCH_POOL.slice(0, 6).map(([name, role]) => ({ name, role }));
  return { starters, bench, mentality: 'balanced', subsUsed: 0 };
}

function detectRoleFromXY(x, y, index) {
  if (index === 0) return 'GK';
  if (x < 0.29) {
    if (y < 0.26) return 'LB';
    if (y > 0.74) return 'RB';
    return 'CB';
  }
  if (x < 0.65) {
    if (x < 0.40 && y >= 0.28 && y <= 0.72) return 'DMF';
    if (x > 0.54 && y >= 0.28 && y <= 0.72) return 'AMF';
    if (y < 0.24) return 'LMF';
    if (y > 0.76) return 'RMF';
    return 'CMF';
  }
  if (y < 0.26) return 'LWF';
  if (y > 0.74) return 'RWF';
  return 'CF';
}

function getZoneOfRole(role) {
  if (role === 'GK') return 'GK';
  if (['CB', 'LB', 'RB'].includes(role)) return 'DEF';
  if (['DMF', 'CMF', 'AMF', 'LMF', 'RMF'].includes(role)) return 'MID';
  return 'ATT';
}

let teamPlans = [buildSquadForClub('arsenal'), buildSquadForClub('realmadrid')];

function note(s, bad = false) {
  const n = $('notice');
  n.textContent = s;
  n.classList.remove('hidden');
  n.style.borderColor = bad ? '#d65b5b' : 'var(--line)';
}
function hideNote() { $('notice').classList.add('hidden'); }

async function action(id, fn) {
  const b = $(id);
  b.disabled = true;
  hideNote();
  try { await fn(); }
  catch (e) { note(e?.message || String(e), true); }
  finally { b.disabled = false; }
}

function showAuth() {
  $('auth').classList.toggle('hidden', !!user);
  $('lobby').classList.toggle('hidden', !user);
  if (!user) $('currentRoom').classList.add('hidden');
}

async function ensureProfile() {
  let r = await sb.from('profiles').select('id,display_name').eq('id', user.id).maybeSingle();
  if (r.error) throw r.error;
  if (!r.data) {
    let x = await sb.from('profiles').insert({
      id: user.id,
      display_name: $('displayName').value.trim() || user.email.split('@')[0]
    });
    if (x.error && x.error.code !== '23505') throw x.error;
  }
}

async function onSession(session) {
  user = session?.user || null;
  showAuth();
  if (user) {
    await ensureProfile();
    $('who').textContent = user.email;
    await refreshRooms();
  }
}

async function refreshRooms() {
  let r = await sb.from('game_rooms').select('id,room_code,room_name').eq('status', 'waiting').order('created_at', { ascending: false }).limit(20);
  if (r.error) throw r.error;
  const el = $('rooms');
  el.replaceChildren();
  if (!r.data.length) { el.textContent = 'ยังไม่มีห้องเปิดอยู่'; return; }
  for (const x of r.data) {
    const d = document.createElement('div');
    d.className = 'room';
    const t = document.createElement('span');
    t.textContent = `${x.room_name} · ${x.room_code}`;
    const b = document.createElement('button');
    b.className = 'secondary';
    b.textContent = 'เข้าร่วม';
    b.onclick = () => { $('roomCode').value = x.room_code; $('join').click(); };
    d.append(t, b);
    el.append(d);
  }
}

let matchTimer = null, matchState = null, matchSpeed = 1, matchPaused = false, matchSolo = false;

function getMyTeamIndex() {
  return (matchSolo || isRoomHost) ? 0 : 1;
}

function analyzeCoords(starters, clubId, mentality) {
  const base = clubData[clubId] || { att: 82, mid: 82, def: 82 };
  let defCount = 0, midCount = 0, attCount = 0;

  for (let i = 1; i < starters.length; i++) {
    const role = starters[i].role || detectRoleFromXY(starters[i].x, starters[i].y, i);
    const zone = getZoneOfRole(role);
    if (zone === 'DEF') defCount++;
    else if (zone === 'MID') midCount++;
    else attCount++;
  }

  let attBonus = (attCount - 2) * 3.8;
  let midBonus = (midCount - 4) * 3.0;
  let defBonus = (defCount - 4) * 3.8;

  if (mentality === 'attack') { attBonus += 6; defBonus -= 5; }
  if (mentality === 'defensive') { attBonus -= 5; defBonus += 6; }

  return {
    shape: `${defCount} - ${midCount} - ${attCount}`,
    att: Math.round(Math.max(50, Math.min(99, base.att + attBonus))),
    mid: Math.round(Math.max(50, Math.min(99, base.mid + midBonus))),
    def: Math.round(Math.max(50, Math.min(99, base.def + defBonus)))
  };
}

function renderSquadLists() {
  const idx = getMyTeamIndex();
  const plan = teamPlans[idx];

  const xiEl = $('startingXIList');
  xiEl.replaceChildren();
  plan.starters.forEach((p, i) => {
    const row = document.createElement('div');
    row.className = 'squad-item' + (i === selectedPinIndex ? ' active' : '');
    row.innerHTML = `<span class="squad-pos">${p.role}</span><span>#${i + 1} ${p.name}</span>`;
    row.onclick = () => {
      selectedPinIndex = i;
      renderPinsFromCurrentPlan();
      renderRoleEditorUI();
      renderSquadLists();
    };
    xiEl.append(row);
  });

  const benchEl = $('benchList');
  benchEl.replaceChildren();
  plan.bench.forEach((bPlayer, bIdx) => {
    const row = document.createElement('div');
    row.className = 'squad-item';
    row.innerHTML = `<span class="squad-pos">${bPlayer.role}</span><span>${bPlayer.name}</span><span class="muted">เปลี่ยน</span>`;
    row.onclick = () => {
      if (matchState?.finished) return;
      if (plan.subsUsed >= 5) {
        note('เปลี่ยนตัวครบโควตา 5 คนแล้ว', true);
        return;
      }
      const outPlayer = plan.starters[selectedPinIndex];
      const incoming = {
        name: bPlayer.name,
        role: outPlayer.role,
        x: outPlayer.x,
        y: outPlayer.y
      };
      plan.bench[bIdx] = { name: outPlayer.name, role: outPlayer.role };
      plan.starters[selectedPinIndex] = incoming;
      plan.subsUsed++;

      renderRoleEditorUI();
      renderSquadLists();
      syncMyPlanTo3DAndNetwork(false);
      const minText = matchState ? `${matchState.minute}'` : '';
      logEvent(`${minText} 🔄 เปลี่ยนตัว: ${incoming.name} ลงสนามแทน ${outPlayer.name} (${plan.subsUsed}/5)`, !matchSolo && isRoomHost);
    };
    benchEl.append(row);
  });
}

function renderRoleEditorUI() {
  const idx = getMyTeamIndex();
  const pt = teamPlans[idx].starters[selectedPinIndex] || teamPlans[idx].starters[1];
  const currentRole = pt.role || detectRoleFromXY(pt.x, pt.y, selectedPinIndex);

  $('selectedPlayerLabel').textContent = `${pt.name} (#${selectedPinIndex + 1}) · ตำแหน่ง: ${currentRole}`;
  const container = $('roleButtons');
  container.replaceChildren();

  if (selectedPinIndex === 0) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'secondary sm active-pos';
    b.textContent = 'GK (ผู้รักษาประตู)';
    container.append(b);
    return;
  }

  for (const rName of outfieldRoleChoices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary sm' + (currentRole === rName ? ' active-pos' : '');
    btn.textContent = rName;
    btn.onclick = () => {
      const slot = roleSlots[rName];
      if (!slot) return;
      teamPlans[idx].starters[selectedPinIndex] = { ...pt, x: slot.x, y: slot.y, role: rName };
      renderPinsFromCurrentPlan();
      renderRoleEditorUI();
      renderSquadLists();
      syncMyPlanTo3DAndNetwork(true);
    };
    container.append(btn);
  }
}

function updateTacticSummaryUI() {
  const idx = getMyTeamIndex();
  const plan = teamPlans[idx];
  const clubId = matchState?.clubs?.[idx] || $('club').value || 'arsenal';
  const stats = analyzeCoords(plan.starters, clubId, plan.mentality);

  $('detectedShape').textContent = stats.shape;
  $('effAtt').textContent = stats.att;
  $('effMid').textContent = stats.mid;
  $('effDef').textContent = stats.def;
}

function syncMyPlanTo3DAndNetwork(announce = false) {
  const idx = getMyTeamIndex();
  const plan = teamPlans[idx];

  updateTacticSummaryUI();
  match3d?.setCustomPositions(idx, plan.starters);

  if (!matchSolo && channel && matchState && !matchState.finished) {
    if (isRoomHost) {
      if (announce) {
        logEvent(`📋 ${matchState.names[0]} ปรับแผน ${$('detectedShape').textContent}`, true);
      }
    } else {
      channel.send({
        type: 'broadcast',
        event: 'guest_plan',
        payload: { starters: plan.starters, mentality: plan.mentality, announce }
      });
    }
  } else if (matchSolo && announce && matchState && !matchState.finished) {
    logEvent(`📋 คุณอัปเดตแผนเป็น ${$('detectedShape').textContent}`);
  }
}

function initTacticalBoard() {
  const board = $('pitchBoard');
  board.querySelectorAll('.player-pin').forEach(el => el.remove());

  const idx = getMyTeamIndex();
  const starters = teamPlans[idx].starters;

  starters.forEach((pt, i) => {
    const pin = document.createElement('div');
    pin.className = 'player-pin' + (i === 0 ? ' gk' : '') + (i === selectedPinIndex ? ' selected' : '');
    pin.textContent = i + 1;
    pin.title = `${pt.name} (${pt.role})`;
    pin.style.left = (pt.x * 100) + '%';
    pin.style.top = (pt.y * 100) + '%';

    const tag = document.createElement('span');
    tag.className = 'pos-tag';
    tag.textContent = pt.role || detectRoleFromXY(pt.x, pt.y, i);
    pin.append(tag);

    pin.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      selectedPinIndex = i;
      board.querySelectorAll('.player-pin').forEach((el, k) => el.classList.toggle('selected', k === i));
      renderRoleEditorUI();
      renderSquadLists();

      pin.setPointerCapture(e.pointerId);
      pin.classList.add('dragging');
    });

    pin.addEventListener('pointermove', (e) => {
      if (!pin.hasPointerCapture(e.pointerId)) return;
      const rect = board.getBoundingClientRect();
      let nx = (e.clientX - rect.left) / rect.width;
      let ny = (e.clientY - rect.top) / rect.height;

      if (i === 0) {
        nx = Math.max(0.03, Math.min(0.15, nx));
        ny = Math.max(0.26, Math.min(0.74, ny));
      } else {
        nx = Math.max(0.11, Math.min(0.94, nx));
        ny = Math.max(0.08, Math.min(0.92, ny));
      }

      const newRole = detectRoleFromXY(nx, ny, i);
      teamPlans[idx].starters[i] = { ...teamPlans[idx].starters[i], x: nx, y: ny, role: newRole };
      pin.style.left = (nx * 100) + '%';
      pin.style.top = (ny * 100) + '%';
      tag.textContent = newRole;

      renderRoleEditorUI();
      renderSquadLists();
      updateTacticSummaryUI();
      match3d?.setCustomPositions(idx, teamPlans[idx].starters);
    });

    const endDrag = (e) => {
      if (pin.hasPointerCapture(e.pointerId)) pin.releasePointerCapture(e.pointerId);
      if (pin.classList.contains('dragging')) {
        pin.classList.remove('dragging');
        syncMyPlanTo3DAndNetwork(true);
      }
    };

    pin.addEventListener('pointerup', endDrag);
    pin.addEventListener('pointercancel', endDrag);

    board.append(pin);
  });

  renderRoleEditorUI();
  renderSquadLists();
  updateTacticSummaryUI();
}

function renderPinsFromCurrentPlan() {
  const board = $('pitchBoard');
  const idx = getMyTeamIndex();
  const starters = teamPlans[idx].starters;
  const pins = board.querySelectorAll('.player-pin');

  pins.forEach((pin, i) => {
    const pt = starters[i];
    if (!pt) return;
    pin.classList.toggle('selected', i === selectedPinIndex);
    pin.style.left = (pt.x * 100) + '%';
    pin.style.top = (pt.y * 100) + '%';
    const tag = pin.querySelector('.pos-tag');
    if (tag) tag.textContent = pt.role || detectRoleFromXY(pt.x, pt.y, i);
  });
}

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.onclick = () => {
    const preset = formationPresets[btn.dataset.preset];
    if (!preset) return;
    const idx = getMyTeamIndex();
    teamPlans[idx].starters = preset.map((slot, i) => ({
      name: teamPlans[idx].starters[i]?.name || `Player ${i + 1}`,
      role: slot.role,
      x: slot.x,
      y: slot.y
    }));
    renderPinsFromCurrentPlan();
    renderRoleEditorUI();
    renderSquadLists();
    syncMyPlanTo3DAndNetwork(true);
  };
});

$('tacticMentality').onchange = () => {
  const idx = getMyTeamIndex();
  teamPlans[idx].mentality = $('tacticMentality').value;
  syncMyPlanTo3DAndNetwork(true);
};

function logEvent(text, broadcast = false) {
  const log = $('eventLog');
  const row = document.createElement('div');
  row.textContent = text;
  log.prepend(row);
  while (log.children.length > 30) log.lastChild.remove();

  if (broadcast && channel && isRoomHost && !matchSolo) {
    channel.send({ type: 'broadcast', event: 'match_log', payload: { text } });
  }
}

function updateMatchUI() {
  if (!matchState) return;
  $('matchClock').textContent = String(matchState.minute).padStart(2, '0') + ':00';
  $('scorePill').textContent = `${matchState.names[0]} ${matchState.goals[0]} - ${matchState.goals[1]} ${matchState.names[1]}`;
  $('shotsStat').textContent = `${matchState.shots[0]} - ${matchState.shots[1]}`;
  $('possessionStat').textContent = `${matchState.possession[0]}% - ${matchState.possession[1]}%`;
  $('cardsStat').textContent = `${matchState.yellow[0]}/${matchState.red[0]} - ${matchState.yellow[1]}/${matchState.red[1]}`;
  match3d?.setRedCards(matchState.red[0], matchState.red[1]);
}

function stopMatch() {
  if (matchTimer) { clearInterval(matchTimer); matchTimer = null; }
}

function getEffectiveStats(side) {
  const clubId = matchState.clubs[side];
  const plan = teamPlans[side];
  const stats = analyzeCoords(plan.starters, clubId, plan.mentality);
  const redPenalty = matchState.red[side] * 12;

  return {
    att: Math.max(45, stats.att - redPenalty),
    mid: Math.max(45, stats.mid - redPenalty),
    def: Math.max(45, stats.def - redPenalty)
  };
}

function pickScorerOrCardPlayer(side, attackOnly = false) {
  const starters = teamPlans[side]?.starters || [];
  if (!starters.length) return 'ผู้เล่น';
  if (attackOnly) {
    const attackers = starters.slice(5);
    const pool = attackers.length ? attackers : starters.slice(1);
    return pool[Math.floor(Math.random() * pool.length)].name;
  }
  const outfield = starters.slice(1);
  return outfield[Math.floor(Math.random() * outfield.length)].name;
}

function resetMatchSimulation(clubs = ['arsenal', 'realmadrid']) {
  stopMatch();
  matchPaused = false;
  matchSpeed = 1;

  matchState = {
    minute: 0,
    clubs,
    names: [clubData[clubs[0]]?.name || 'เจ้าบ้าน', clubData[clubs[1]]?.name || 'ทีมเยือน'],
    goals: [0, 0],
    shots: [0, 0],
    yellow: [0, 0],
    red: [0, 0],
    possession: [50, 50],
    finished: false
  };

  $('pauseMatch').textContent = 'พักการแข่งขัน';
  $('speedMatch').textContent = 'ความเร็ว x1';
  $('eventLog').replaceChildren();
  initTacticalBoard();
  match3d?.setRedCards(0, 0);
  match3d?.setCustomPositions(0, teamPlans[0].starters);
  match3d?.setCustomPositions(1, teamPlans[1].starters);

  logEvent(`0' 📣 เริ่มการแข่งขัน: ${matchState.names[0]} พบ ${matchState.names[1]}`, true);
  updateMatchUI();
  runMatchClock();
}

function runMatchClock() {
  stopMatch();
  if (!matchSolo && !isRoomHost) return;

  matchTimer = setInterval(() => {
    if (matchPaused || !matchState || matchState.finished) return;
    matchState.minute += matchSpeed;
    const m = matchState.minute;

    if (matchSolo && m === 65 && matchState.goals[1] < matchState.goals[0]) {
      const botPreset = formationPresets['3-2-5'];
      teamPlans[1].starters = botPreset.map((slot, i) => ({
        name: teamPlans[1].starters[i]?.name || `Bot ${i + 1}`,
        role: slot.role,
        x: slot.x,
        y: slot.y
      }));
      teamPlans[1].mentality = 'attack';
      match3d?.setCustomPositions(1, teamPlans[1].starters);
      logEvent(`65' 🤖 ${matchState.names[1]} ปรับแผนเป็น 3-2-5 บุกเต็มรูปแบบ!`);
    }

    const s0 = getEffectiveStats(0);
    const s1 = getEffectiveStats(1);

    const midRatio = s0.mid / (s0.mid + s1.mid);
    const targetPoss = midRatio * 100;
    const currentPoss = matchState.possession[0] + (targetPoss - matchState.possession[0]) * 0.25 + (Math.random() * 6 - 3);
    const p0 = Math.round(Math.max(22, Math.min(78, currentPoss)));
    matchState.possession = [p0, 100 - p0];

    const totalAttack = (s0.att + s1.att) / 165;
    if (Math.random() < 0.19 * totalAttack) {
      const side = Math.random() < (s0.att / (s0.att + s1.att)) ? 0 : 1;
      const opp = side === 0 ? 1 : 0;
      const atkStat = side === 0 ? s0.att : s1.att;
      const defStat = opp === 0 ? s0.def : s1.def;
      const shooter = pickScorerOrCardPlayer(side, true);
      const gkName = teamPlans[opp]?.starters?.[0]?.name || 'ผู้รักษาประตู';

      matchState.shots[side]++;
      const onTarget = Math.random() < 0.43;

      if (onTarget) {
        const goalChance = 0.23 * (atkStat / defStat);
        if (Math.random() < goalChance) {
          matchState.goals[side]++;
          match3d?.triggerEvent('goal', side, p0);
          if (!matchSolo && isRoomHost && channel) channel.send({ type: 'broadcast', event: 'match_3d', payload: { type: 'goal', side, p0 } });
          logEvent(`${m}' ⚽ GOAL!! ${shooter} ยิงให้ ${matchState.names[side]} ขึ้นนำ!`, true);
        } else {
          match3d?.triggerEvent('shot', side, p0);
          if (!matchSolo && isRoomHost && channel) channel.send({ type: 'broadcast', event: 'match_3d', payload: { type: 'shot', side, p0 } });
          logEvent(`${m}' 🧤 ${gkName} เซฟลูกยิงของ ${shooter} ไว้ได้!`, true);
        }
      } else {
        match3d?.triggerEvent('shot', side, p0);
        logEvent(`${m}' 💨 ${shooter} ยิงหลุดกรอบออกไป`, true);
      }
    } else {
      match3d?.triggerEvent('play', 0, p0);
    }

    if (Math.random() < 0.024) {
      const side = Math.random() < 0.5 ? 0 : 1;
      const culprit = pickScorerOrCardPlayer(side, false);
      matchState.yellow[side]++;
      logEvent(`${m}' 🟨 ใบเหลือง: ${culprit} (${matchState.names[side]})`, true);
    }
    if (Math.random() < 0.006 && matchState.red[0] + matchState.red[1] < 4) {
      const side = Math.random() < 0.5 ? 0 : 1;
      const culprit = pickScorerOrCardPlayer(side, false);
      matchState.red[side]++;
      match3d?.setRedCards(matchState.red[0], matchState.red[1]);
      logEvent(`${m}' 🟥 ใบแดง! ${culprit} (${matchState.names[side]}) ถูกไล่ออก เหลือ ${11 - matchState.red[side]} คน`, true);
    }

    if (m >= 90) {
      matchState.minute = 90;
      matchState.finished = true;
      stopMatch();
      logEvent(`90' 🏁 หมดเวลา — ${matchState.names[0]} ${matchState.goals[0]} - ${matchState.goals[1]} ${matchState.names[1]}`, true);
    }

    updateMatchUI();

    if (!matchSolo && isRoomHost && channel) {
      channel.send({ type: 'broadcast', event: 'match_sync', payload: matchState });
    }
  }, 1000);
}

async function showMatch(members = [], solo = false) {
  $('matchStage').classList.remove('hidden');
  matchSolo = solo;

  const homeClub = members[0]?.club_id || $('club').value || 'arsenal';
  const awayClub = members[1]?.club_id || 'realmadrid';
  const key = homeClub + '|' + awayClub;

  $('matchTitle').textContent = solo ? 'แมตช์ทดลอง: คุณพบกับบอท' : 'สนามแข่งขันออนไลน์ (LIVE)';
  $('matchSub').textContent = solo
    ? `${clubData[homeClub]?.name} พบ ${clubData[awayClub]?.name} · ลากผู้เล่น ปรับตำแหน่ง และเปลี่ยนตัวสำรองได้ตลอดเวลา`
    : (isRoomHost ? 'คุณคือเจ้าบ้าน (Host) · จัดแผนและคุมเวลาได้' : 'คุณคือทีมเยือน (Guest) · จัดแผนและเปลี่ยนตัวแก้เกมได้ตลอดเวลา');

  $('exitSolo').classList.toggle('hidden', !solo);
  $('hostControls').classList.toggle('hidden', !solo && !isRoomHost);
  $('restartMatch').classList.toggle('hidden', !solo);

  if (match3d && match3dKey !== key) {
    match3d.dispose();
    match3d = null;
  }
  if (!match3d) {
    match3d = await create3DMatch($('matchCanvas'), { homeClub, awayClub });
    match3dKey = key;
    $('resetCamera').onclick = () => match3d?.resetCamera();
  } else {
    match3d.resize();
  }

  teamPlans = [buildSquadForClub(homeClub), buildSquadForClub(awayClub)];
  selectedPinIndex = 1;
  $('tacticMentality').value = 'balanced';

  if (solo || isRoomHost) {
    resetMatchSimulation([homeClub, awayClub]);
  } else {
    matchState = {
      minute: 0,
      clubs: [homeClub, awayClub],
      names: [clubData[homeClub]?.name || 'เจ้าบ้าน', clubData[awayClub]?.name || 'ทีมเยือน'],
      goals: [0, 0], shots: [0, 0], yellow: [0, 0], red: [0, 0], possession: [50, 50], finished: false
    };
    initTacticalBoard();
    $('eventLog').replaceChildren();
    logEvent('กำลังเชื่อมต่อสัญญาณถ่ายทอดสดจากเจ้าบ้าน...');
  }
}

async function renderRoom() {
  if (!roomId) return;
  let r = await sb.from('game_rooms').select('*').eq('id', roomId).single();
  if (r.error) throw r.error;
  const room = r.data;

  let m = await sb.from('room_members').select('*').eq('room_id', roomId).order('joined_at');
  if (m.error) throw m.error;

  me = m.data.find(x => x.user_id === user.id);
  isRoomHost = (room.host_id === user.id);

  $('roomTitle').textContent = room.room_name;
  $('shownCode').textContent = room.room_code;
  $('members').replaceChildren();

  for (const x of m.data) {
    const d = document.createElement('div');
    d.className = 'member';
    const cName = clubData[x.club_id]?.name || x.club_id;
    d.textContent = `${x.user_id === user.id ? 'คุณ' : 'ผู้เล่น ' + x.user_id.slice(0, 6)} · ${cName} · ${x.is_ready ? '✅ พร้อมแล้ว' : '⏳ ยังไม่พร้อม'}`;
    $('members').append(d);
  }

  $('ready').textContent = me?.is_ready ? 'ยกเลิกความพร้อม' : '✓ พร้อมแข่งขัน';
  $('ready').disabled = !me || room.status !== 'waiting';
  $('start').classList.toggle('hidden', !isRoomHost || room.status !== 'waiting');
  $('start').disabled = m.data.length < 2 || !m.data.every(x => x.is_ready);
  $('started').classList.toggle('hidden', room.status !== 'in_progress');

  if (room.status === 'in_progress') {
    if (!matchState || matchState.finished) {
      try { await showMatch(m.data, false); }
      catch (e) { note('เปิดสนาม 3 มิติไม่สำเร็จ: ' + e.message, true); }
    }
  } else {
    $('matchStage').classList.add('hidden');
  }
}

async function enterRoom(id) {
  if (channel) await sb.removeChannel(channel);
  roomId = id;
  matchState = null;
  $('currentRoom').classList.remove('hidden');

  channel = sb.channel('fm-room-' + id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: 'room_id=eq.' + id }, () => renderRoom().catch(e => note(e.message, true)))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms', filter: 'id=eq.' + id }, () => renderRoom().catch(e => note(e.message, true)))
    .on('broadcast', { event: 'match_sync' }, ({ payload }) => {
      if (!isRoomHost) {
        matchState = payload;
        updateMatchUI();
      }
    })
    .on('broadcast', { event: 'match_log' }, ({ payload }) => {
      if (!isRoomHost) {
        logEvent(payload.text, false);
      }
    })
    .on('broadcast', { event: 'guest_plan' }, ({ payload }) => {
      if (isRoomHost && matchState && !matchState.finished) {
        teamPlans[1] = { ...teamPlans[1], starters: payload.starters, mentality: payload.mentality };
        match3d?.setCustomPositions(1, payload.starters);
        if (payload.announce) {
          const stats = analyzeCoords(payload.starters, matchState.clubs[1], payload.mentality);
          logEvent(`📋 ${matchState.names[1]} ปรับแผน ${stats.shape}`, true);
        }
      }
    })
    .on('broadcast', { event: 'match_3d' }, ({ payload }) => {
      if (!isRoomHost) {
        match3d?.triggerEvent(payload.type, payload.side, payload.p0);
      }
    })
    .subscribe();

  await renderRoom();
  $('currentRoom').scrollIntoView({ behavior: 'smooth' });
}

$('pauseMatch').onclick = () => {
  if (!matchState || matchState.finished) return;
  matchPaused = !matchPaused;
  $('pauseMatch').textContent = matchPaused ? 'เล่นต่อ' : 'พักการแข่งขัน';
};
$('speedMatch').onclick = () => {
  matchSpeed = matchSpeed === 1 ? 2 : matchSpeed === 2 ? 4 : 1;
  $('speedMatch').textContent = 'ความเร็ว x' + matchSpeed;
};
$('restartMatch').onclick = () => {
  if (!matchSolo) return;
  resetMatchSimulation(matchState.clubs);
};

$('signup').onclick = () => action('signup', async () => {
  const email = $('email').value.trim(), password = $('password').value;
  if (!email || password.length < 6) throw Error('กรอกอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร');
  let r = await sb.auth.signUp({ email, password, options: { data: { display_name: $('displayName').value.trim() } } });
  if (r.error) throw r.error;
  if (r.data.session) { await onSession(r.data.session); note('สมัครสมาชิกสำเร็จ'); }
  else note('สมัครแล้ว กรุณาตรวจอีเมลและกดยืนยันก่อนเข้าสู่ระบบ');
});

$('login').onclick = () => action('login', async () => {
  const email = $('email').value.trim(), password = $('password').value;
  if (!email || !password) throw Error('กรุณากรอกอีเมลและรหัสผ่าน');
  let r = await sb.auth.signInWithPassword({ email, password });
  if (r.error) throw r.error;
  await onSession(r.data.session);
  note('เข้าสู่ระบบสำเร็จ');
});

$('logout').onclick = () => action('logout', async () => {
  if (channel) await sb.removeChannel(channel);
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  await sb.auth.signOut();
  user = null; roomId = null; matchState = null;
  showAuth();
  $('matchStage').classList.add('hidden');
  note('ออกจากระบบแล้ว');
});

$('soloPlay').onclick = () => action('soloPlay', async () => {
  const home = $('club').value;
  const botPool = Object.keys(clubData).filter(x => x !== home);
  const bot = botPool[Math.floor(Math.random() * botPool.length)] || 'realmadrid';
  $('currentRoom').classList.add('hidden');
  await showMatch([{ club_id: home }, { club_id: bot }], true);
  $('matchStage').scrollIntoView({ behavior: 'smooth' });
  note(`เริ่มสนามทดลอง ${clubData[home].name} พบ ${clubData[bot].name} แล้ว!`);
});

$('exitSolo').onclick = () => {
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  matchState = null;
  $('matchStage').classList.add('hidden');
  $('lobby').scrollIntoView({ behavior: 'smooth' });
};

$('create').onclick = () => action('create', async () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, n => alphabet[n % alphabet.length]).join('');
  let r = await sb.from('game_rooms').insert({
    room_code: code,
    room_name: $('roomName').value || 'Football Manager Room',
    host_id: user.id,
    mode: 'duel',
    max_players: 2
  }).select('id').single();
  if (r.error) throw r.error;
  let m = await sb.from('room_members').insert({
    room_id: r.data.id,
    user_id: user.id,
    club_id: $('club').value,
    member_role: 'host'
  });
  if (m.error) throw m.error;
  await enterRoom(r.data.id);
  await refreshRooms();
  note('สร้างห้องสำเร็จ ส่งรหัสให้เพื่อนได้เลย');
});

$('join').onclick = () => action('join', async () => {
  const code = $('roomCode').value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) throw Error('กรุณากรอกรหัส 6 ตัว');
  let r = await sb.rpc('join_room_by_code', { p_room_code: code, p_club_id: $('club').value });
  if (r.error) throw r.error;
  await enterRoom(r.data);
  note('เข้าห้องสำเร็จ');
});

$('refresh').onclick = () => action('refresh', refreshRooms);

$('ready').onclick = () => action('ready', async () => {
  let r = await sb.rpc('set_room_ready', { p_room_id: roomId, p_is_ready: !me.is_ready });
  if (r.error) throw r.error;
  await renderRoom();
});

$('start').onclick = () => action('start', async () => {
  let m = await sb.from('room_members').select('is_ready').eq('room_id', roomId);
  if (m.error) throw m.error;
  if (m.data.length < 2 || !m.data.every(x => x.is_ready)) throw Error('ต้องมีผู้เล่นอย่างน้อย 2 คนและทุกคนต้องพร้อม');
  let r = await sb.from('game_rooms').update({ status: 'in_progress', started_at: new Date().toISOString() }).eq('id', roomId).eq('host_id', user.id);
  if (r.error) throw r.error;
  await renderRoom();
});

$('leave').onclick = () => action('leave', async () => {
  if (channel) await sb.removeChannel(channel);
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  let r = await sb.from('room_members').delete().eq('room_id', roomId).eq('user_id', user.id);
  if (r.error) throw r.error;
  roomId = null; matchState = null;
  $('currentRoom').classList.add('hidden');
  $('matchStage').classList.add('hidden');
  await refreshRooms();
  note('ออกจากห้องแล้ว');
});

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('shownCode').textContent); note('คัดลอกรหัสห้องแล้ว'); }
  catch { note('รหัสห้อง: ' + $('shownCode').textContent); }
};

$('roomCode').addEventListener('input', e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));

sb.auth.getSession().then(({ data, error }) => error ? note(error.message, true) : onSession(data.session)).catch(e => note(e.message, true));
sb.auth.onAuthStateChange((event, session) => {
  if (['SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED'].includes(event)) onSession(session).catch(e => note(e.message, true));
});
