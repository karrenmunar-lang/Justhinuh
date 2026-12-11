export type SocialSphere = 'East & West Egg' | 'Valley of Ashes' | 'Underworld & Past';

export type EmblemKind =
  | 'polo'
  | 'golf'
  | 'pearl'
  | 'wrench'
  | 'cufflinks'
  | 'compass'
  | 'greenlight'
  | 'orchid'
  | 'manuscript';

export interface GatsbyCharacter {
  id: string;
  index: string;
  characterName: string;
  defaultMemberName: string;
  isMemberAssignedByDefault: boolean;
  sphere: SocialSphere;
  settingLabel: string;
  socialClass: string;
  summary: string;
  tragicFlaw: string;
  literaryRole: string;
  keyQuote: string;
  quoteChapter: string;
  analysisParagraphs: string[];
  emblem: EmblemKind;
}

export interface AnalysisSection {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  marginNoteTitle: string;
  marginNoteBody: string;
  relatedCharacterIds: string[];
}

export interface SymbolPlate {
  id: string;
  index: string;
  title: string;
  chapterRef: string;
  summary: string;
  analysis: string;
}

export const GATSBY_CHARACTERS: GatsbyCharacter[] = [
  {
    id: 'tom-buchanan',
    index: '01',
    characterName: 'Tom Buchanan',
    defaultMemberName: 'Jestoni',
    isMemberAssignedByDefault: true,
    sphere: 'East & West Egg',
    settingLabel: 'East Egg',
    socialClass: 'Inherited Old Money',
    summary:
      'Daisy’s husband. He is rich, arrogant, dominant, and unfaithful to his wife.',
    tragicFlaw: 'Entitlement & Moral Brutality',
    literaryRole:
      'Embodies the cruel permanence of inherited wealth that crushes those outside his class without remorse.',
    keyQuote:
      '“They were careless people, Tom and Daisy—they smashed up things and creatures and then retreated back into their money or their vast carelessness.”',
    quoteChapter: 'Chapter IX',
    analysisParagraphs: [
      'Tom Buchanan represents the unyielding arrogance of East Egg aristocratic privilege. A former Yale football star forever clinging to past physical dominance, Tom treats both people and social ideals as possessions to be controlled.',
      'His affair with Myrtle Wilson reveals a stark double standard: while he openly maintains a mistress in Manhattan and breaks Myrtle’s nose when she speaks Daisy’s name, he erupts in moral outrage upon learning of Daisy’s feelings for Gatsby. By directing George Wilson to Gatsby’s estate, Tom instrumentalizes Wilson’s grief while escaping every consequence.'
    ],
    emblem: 'polo',
  },
  {
    id: 'jordan-baker',
    index: '02',
    characterName: 'Jordan Baker',
    defaultMemberName: 'Ariel',
    isMemberAssignedByDefault: true,
    sphere: 'East & West Egg',
    settingLabel: 'East Egg & New York',
    socialClass: 'Old Money / Sporting Elite',
    summary:
      'Daisy’s friend and a professional golf player. She is independent and confident but not always honest.',
    tragicFlaw: 'Cynical Detachment & Dishonesty',
    literaryRole:
      'Reflects the modern "New Woman" of the 1920s—self-possessed and emancipated, yet corrupted by casual deceit.',
    keyQuote:
      '“I hate careless people. That’s why I like you.”',
    quoteChapter: 'Chapter III',
    analysisParagraphs: [
      'Jordan Baker navigates Jazz Age high society on her own terms. Unlike Daisy, she refuses domestic passivity, carving out autonomy as a nationally recognized amateur golf champion with a cool, guarded demeanor.',
      'Yet Fitzgerald frames her independence alongside persistent dishonesty—from rumors that she cheated in her first major tournament by moving a ball from a bad lie, to her reckless driving and emotional evasion. Jordan embodies the moral compromise of an era where charm and survival outrank truth.'
    ],
    emblem: 'golf',
  },
  {
    id: 'myrtle-wilson',
    index: '03',
    characterName: 'Myrtle Wilson',
    defaultMemberName: 'Chadeng',
    isMemberAssignedByDefault: true,
    sphere: 'Valley of Ashes',
    settingLabel: 'Valley of Ashes',
    socialClass: 'Working Poor',
    summary:
      'Tom Buchanan’s mistress. She wants to escape poverty and live a luxurious life.',
    tragicFlaw: 'Desperate Social Aspiration',
    literaryRole:
      'Illustrates the lethal cost of chasing upward mobility inside a rigid class hierarchy that treats the poor as disposable.',
    keyQuote:
      '“I married him because I thought he was a gentleman. I thought he knew something about breeding, but he wasn’t fit to lick my shoe.”',
    quoteChapter: 'Chapter II',
    analysisParagraphs: [
      'Trapped in the suffocating dust of the Valley of Ashes, Myrtle Wilson possesses a fierce, restless vitality that refuses to accept her husband’s quiet poverty. Her Manhattan apartment with Tom becomes a stage where she performs wealth through silk dresses, gossip magazines, and theatrical airs.',
      'Myrtle’s tragedy mirrors Gatsby’s from the opposite end of the social ladder: both believe money and reinvention can buy belonging. When she rushes out onto the highway mistaking Gatsby’s yellow car for Tom’s, she becomes the literal casualty of East Egg’s recklessness.'
    ],
    emblem: 'pearl',
  },
  {
    id: 'george-wilson',
    index: '04',
    characterName: 'George Wilson',
    defaultMemberName: 'Mark Jover',
    isMemberAssignedByDefault: true,
    sphere: 'Valley of Ashes',
    settingLabel: 'Valley of Ashes',
    socialClass: 'Working-Class Proprietor',
    summary:
      'Myrtle’s husband and the owner of a garage. He is kind but poor and troubled by his problems.',
    tragicFlaw: 'Grief-Stricken Despair & Misguided Vengeance',
    literaryRole:
      'Stands as the novel’s beaten moral conscience—an honest laborer broken by industrial neglect, betrayal, and upper-class deceit.',
    keyQuote:
      '“God sees everything,” repeated Wilson.',
    quoteChapter: 'Chapter VIII',
    analysisParagraphs: [
      'Covered in the gray ash of his struggling garage, George Wilson is described as spiritless, anemic, and faintly handsome—a man worn down by unrewarded toil and quiet devotion to a wife who despises his lack of wealth.',
      'After Myrtle’s death, Wilson’s shattered mind looks up at the faded billboard eyes of Doctor T. J. Eckleburg, mistaking commercial spectacle for divine judgment. Manipulated by Tom Buchanan into blaming Gatsby, Wilson commits murder and suicide—proving how the collateral damage of the rich destroys the innocent.'
    ],
    emblem: 'wrench',
  },
  {
    id: 'meyer-wolfsheim',
    index: '05',
    characterName: 'Meyer Wolfsheim',
    defaultMemberName: 'Fajardo',
    isMemberAssignedByDefault: true,
    sphere: 'Underworld & Past',
    settingLabel: 'Manhattan Underworld',
    socialClass: 'Prohibition Syndicate',
    summary:
      'Gatsby’s friend and business partner. He is intelligent but has connections to illegal activities.',
    tragicFlaw: 'Transactional Opportunism',
    literaryRole:
      'Exposes the illicit criminal foundation beneath Gatsby’s glittering fortune and the compromised reality of the American Dream.',
    keyQuote:
      '“Let us learn to show our friendship for a man when he is alive and not after he is dead.”',
    quoteChapter: 'Chapter IX',
    analysisParagraphs: [
      'Shrewd, theatrical, and calculating—wearing cufflinks made of human molars—Meyer Wolfsheim is the underworld architect behind Gatsby’s sudden bootlegging wealth, most infamously credited with fixing the 1919 World Series.',
      'Through Wolfsheim, Fitzgerald dismantles the myth of clean self-made success. While Wolfsheim claims loyalty to the man he "made," he refuses to attend Gatsby’s funeral to avoid scandal, underscoring how strictly transactional their world truly is.'
    ],
    emblem: 'cufflinks',
  },
  {
    id: 'dan-cody',
    index: '06',
    characterName: 'Dan Cody',
    defaultMemberName: 'Justine',
    isMemberAssignedByDefault: true,
    sphere: 'Underworld & Past',
    settingLabel: 'Lake Superior & High Seas',
    socialClass: 'Frontier Mining Tycoon',
    summary:
      'A wealthy businessman who becomes Gatsby’s mentor and inspires him to pursue wealth and success.',
    tragicFlaw: 'Self-Indulgent Frontier Excess',
    literaryRole:
      'Catalyzes James Gatz’s transformation into Jay Gatsby, teaching him ambition, poise, and the illusion that fortune equals nobility.',
    keyQuote:
      '“He was a product of the Nevada silver fields, of the Yukon, of every rush for metal since seventy-five.”',
    quoteChapter: 'Chapter VI',
    analysisParagraphs: [
      'When seventeen-year-old James Gatz rows out to warn Dan Cody’s yacht of an approaching storm, Cody becomes the boy’s gateway out of rural poverty. For five years aboard the Tuolomee, Cody serves as mentor, employer, and surrogate father.',
      'Though Cody leaves Gatsby twenty-five thousand dollars that his mistress Ella Kaye legally intercepts, the deeper inheritance is psychological: Cody’s flamboyant wealth and self-reinvention convince young Gatsby that money can rewrite destiny—an illusion that drives his entire tragic arc.'
    ],
    emblem: 'compass',
  },
  {
    id: 'jay-gatsby',
    index: '07',
    characterName: 'Jay Gatsby',
    defaultMemberName: 'Member 7',
    isMemberAssignedByDefault: false,
    sphere: 'East & West Egg',
    settingLabel: 'West Egg',
    socialClass: 'Self-Made New Money',
    summary:
      'Born James Gatz, he builds an opulent West Egg empire solely to win back Daisy Buchanan and repeat the past.',
    tragicFlaw: 'Idealistic Obsession with the Past',
    literaryRole:
      'The tragic protagonist whose boundless capacity for hope collides fatally with a corrupt, class-bound reality.',
    keyQuote:
      '“Can’t repeat the past?” he cried incredulously. “Why of course you can!”',
    quoteChapter: 'Chapter VI',
    analysisParagraphs: [
      'Jay Gatsby is Fitzgerald’s tragic dreamer: a man who invents himself out of Platonic idealism, bootlegged fortune, and relentless longing. His lavish Saturday night parties are not expressions of vanity, but an elaborate lure meant to draw Daisy across the bay.',
      'Gatsby’s greatness—and his doom—lies in mistaking Daisy’s gilded charm for a transcendent ideal. Standing alone in the water of his swimming pool, he dies defending a dream that had already abandoned him.'
    ],
    emblem: 'greenlight',
  },
  {
    id: 'daisy-buchanan',
    index: '08',
    characterName: 'Daisy Buchanan',
    defaultMemberName: 'Member 8',
    isMemberAssignedByDefault: false,
    sphere: 'East & West Egg',
    settingLabel: 'East Egg',
    socialClass: 'Inherited Old Money',
    summary:
      'Nick’s cousin and Tom’s wife. Radiantly charming and golden, yet ultimately anchored to comfort and carelessness.',
    tragicFlaw: 'Moral Cowardice & Complicity',
    literaryRole:
      'Personifies the seductive promise—and hollow core—of aristocratic beauty and material privilege.',
    keyQuote:
      '“Her voice is full of money,” he said suddenly.',
    quoteChapter: 'Chapter VII',
    analysisParagraphs: [
      'Daisy Fay Buchanan captivates every room with a voice Nick compares to cymbals and Gatsby hears as the sound of money itself. Beneath her romantic vulnerability, however, lies a deeply ingrained instinct for self-preservation.',
      'Even after fatally striking Myrtle Wilson with Gatsby’s car, Daisy allows Gatsby to take the blame and vanishes with Tom without sending a word or a flower to Gatsby’s funeral—cementing the novel’s indictment of old-money indifference.'
    ],
    emblem: 'orchid',
  },
  {
    id: 'nick-carraway',
    index: '09',
    characterName: 'Nick Carraway',
    defaultMemberName: 'Member 9',
    isMemberAssignedByDefault: false,
    sphere: 'East & West Egg',
    settingLabel: 'West Egg',
    socialClass: 'Midwestern Observer',
    summary:
      'A Yale graduate and bond salesman from Minnesota who narrates Gatsby’s rise, disillusionment, and tragic fall.',
    tragicFlaw: 'Reluctant Complicity & Disillusionment',
    literaryRole:
      'Provides the moral lens through which the reader weighs Gatsby’s romantic faith against the East’s spiritual bankruptcy.',
    keyQuote:
      '“Gatsby turned out all right at the end; it is what preyed on Gatsby, what foul dust floated in the wake of his dreams...”',
    quoteChapter: 'Chapter I',
    analysisParagraphs: [
      'Claiming he is "inclined to reserve all judgments," Nick Carraway becomes confidant to Tom’s affair, Jordan’s cynicism, and Gatsby’s reunion with Daisy. His Midwestern reserve makes him both insider and outsider to Long Island’s excess.',
      'By the novel’s end, Nick is the sole loyal mourner left organizing Gatsby’s funeral. Disgusted by the moral vacuum of the East, he returns home to Minnesota—leaving behind an elegy for a nation forever chasing a receding green light.'
    ],
    emblem: 'manuscript',
  },
];

export const ANALYSIS_SECTIONS: AnalysisSection[] = [
  {
    id: 'american-dream',
    index: '01',
    title: 'The Tragedy of the American Dream',
    subtitle: 'Reinvention, Illusion, and the Unreachable Past',
    paragraphs: [
      'Published in 1925 at the height of the Jazz Age, F. Scott Fitzgerald’s The Great Gatsby is structured as an American tragedy. Like classical tragic heroes, Jay Gatsby possesses a singular nobility of scale—what Nick Carraway calls an "extraordinary gift for hope"—paired with a fatal blindness. Mentored in his youth by frontier tycoon Dan Cody and financed in adulthood by Meyer Wolfsheim’s underworld enterprises, Gatsby mistakes material accumulation for spiritual transformation.',
      'His tragedy crystallizes in his conviction that time itself can be conquered: that five years of separation and Daisy’s marriage to Tom Buchanan can be erased by a marble mansion and an endless parade of champagne glasses. When Gatsby demands that Daisy say she never loved Tom, he asks reality to surrender to myth—and the myth collapses.'
    ],
    marginNoteTitle: 'Archival Note · Ch. VI',
    marginNoteBody:
      'Dan Cody’s yacht, the Tuolomee, introduces James Gatz to wealth at seventeen, while Meyer Wolfsheim later supplies the illicit capital that turns Gatz into "Jay Gatsby."',
    relatedCharacterIds: ['jay-gatsby', 'dan-cody', 'meyer-wolfsheim'],
  },
  {
    id: 'class-carelessness',
    index: '02',
    title: 'Old Money vs. New Money & The Valley of Ashes',
    subtitle: 'Geography as Moral Hierarchy',
    paragraphs: [
      'Fitzgerald maps the tragedy onto physical geography. Across the bay from Gatsby’s theatrical West Egg estate lies East Egg—home to Tom and Daisy Buchanan and their fashionable ally Jordan Baker. East Egg wealth requires no performance; it carries an inherited immunity that allows its residents to treat the lives of others as transient amusements.',
      'Between Long Island and Manhattan stretches the Valley of Ashes, where George and Myrtle Wilson endure the soot of industrial modernity. While Myrtle reaches upward toward Tom’s promise of luxury and George labors in quiet faith, both are destroyed by the collision of East and West Egg—while Tom and Daisy quietly pack their bags and leave no forwarding address.'
    ],
    marginNoteTitle: 'Geographic Triad',
    marginNoteBody:
      'East Egg (Tom, Daisy, Jordan) · West Egg (Gatsby, Nick) · Valley of Ashes (George & Myrtle Wilson).',
    relatedCharacterIds: ['tom-buchanan', 'myrtle-wilson', 'george-wilson'],
  },
  {
    id: 'moral-reckoning',
    index: '03',
    title: 'Witness, Complicity, and Elegy',
    subtitle: 'Nick Carraway’s Moral Reckoning',
    paragraphs: [
      'Every tragedy demands a chorus or witness capable of naming what was lost. Nick Carraway begins the summer intoxicated by the spectacle of New York, only to discover that Jordan Baker’s poise conceals casual dishonesty and Daisy’s luminous voice conceals emotional cowardice.',
      'In the final chapter, standing beside Gatsby’s abandoned pier, Nick widens Gatsby’s personal defeat into a national elegy. The green light becomes the symbol of every human aspiration forever receding into the future—"boats against the current, borne back ceaselessly into the past."'
    ],
    marginNoteTitle: 'Final Elegy · Ch. IX',
    marginNoteBody:
      'Only Nick, Gatsby’s father Henry Gatz, and "Owl Eyes" attend Gatsby’s rain-soaked funeral—underscoring the emptiness of Jazz Age popularity.',
    relatedCharacterIds: ['nick-carraway', 'daisy-buchanan', 'jordan-baker'],
  },
];

export const SYMBOL_PLATES: SymbolPlate[] = [
  {
    id: 'green-light',
    index: 'Plate I',
    title: 'The Green Light at Daisy’s Dock',
    chapterRef: 'Chapters I, V & IX',
    summary: 'Hope, longing, and the elusive promise of the American Dream.',
    analysis:
      'First glimpsed as Gatsby trembles and reaches across the dark water toward East Egg, the green light embodies both his yearning for Daisy and humanity’s broader pursuit of an idealized future that recedes as soon as we draw near.',
  },
  {
    id: 'valley-of-ashes',
    index: 'Plate II',
    title: 'The Valley of Ashes & Eckleburg’s Eyes',
    chapterRef: 'Chapters II & VIII',
    summary: 'Industrial decay, class entrapment, and the illusion of moral oversight.',
    analysis:
      'Home to George and Myrtle Wilson’s garage, this gray wasteland exposes the human cost beneath Jazz Age prosperity. Above it looms the faded optometrist billboard of Doctor T. J. Eckleburg—empty commercial eyes that George mistakes for the gaze of God.',
  },
  {
    id: 'west-egg-mansion',
    index: 'Plate III',
    title: 'Gatsby’s West Egg Mansion',
    chapterRef: 'Chapters III & VI',
    summary: 'Spectacle as stagecraft—new money seeking acceptance through performance.',
    analysis:
      'Filled with uncut library books, imported champagne, and uninvited guests, the mansion is a monument to Gatsby’s self-invention inspired by Dan Cody and funded through Meyer Wolfsheim. Once Daisy rejects him, the house falls instantly dark and hollow.',
  },
];
