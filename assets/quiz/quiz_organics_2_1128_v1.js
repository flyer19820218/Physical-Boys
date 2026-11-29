/* Multiple-choice practice for organics_2.html (V6 5-tab layout, 2026-11-28):
 * 25 questions preserved from quiz_organics_2_1028_v1.js, mapped 5 per tab (#tab1..#tab5) and length-balanced for mcq_check. */
(() => {
  'use strict';
  const LQ = window.LessonQuiz;
  if (!LQ || !LQ.addStatic) return;
  const { P, Q } = LQ;

  LQ.addStatic('organics_2', {
    '#tab1': [
      Q(P('烴類是由哪些元素組成的有機物？', 'Which elements make up a hydrocarbon?'),
        [P('只含碳與氧', 'Only carbon and oxygen'), P('只含氫與氯', 'Only hydrogen & chlorine'), P('只含碳與氮', 'Only carbon and nitrogen'), P('只含碳與氫', 'Only carbon and hydrogen')], 3,
        P('烴類只含碳（C）與氫（H）兩種元素。', 'Hydrocarbons contain only carbon (C) and hydrogen (H).'),
        P('烴的字形是「碳」加「氫」。', 'The word combines carbon and hydrogen.')),
      Q(P('直鏈烷類的通式為何？', 'What is the general formula of straight-chain alkanes?'),
        [P('CₙH₂ₙ₊₂', 'CnH2n+2'), P('CₙH₂ₙ₋₂', 'CnH2n−2'), P('CₙHₙ₊₂', 'CnHn+2'), P('CₙH₂ₙ₊₀', 'CnH2n+0')], 0,
        P('直鏈烷類通式為 CₙH₂ₙ₊₂，例如丙烷 C₃H₈。', 'Straight-chain alkanes follow CnH2n+2, e.g. propane C₃H₈.'),
        P('n = 3 時要得到 C₃H₈。', 'For n = 3 it must give C₃H₈.')),
      Q(P('隨著碳數增加，常溫下烷類的狀態大致如何變化？', 'As carbon number grows, how does alkane state change?'),
        [P('由固體變液體再變氣體', 'Solid, then liquid, then gas'), P('由液體變氣體再變固體', 'Liquid, then gas, then solid'), P('由氣體變液體再變固體', 'Gas, then liquid, then solid'), P('由氣體變固體再變液體', 'Gas, then solid, then liquid')], 2,
        P('碳數越多分子越重，狀態由氣體、液體漸變為固體（如石蠟）。', 'More carbons mean heavier molecules: gas, then liquid, then solid such as wax.'),
        P('甲烷是氣體，石蠟是固體。', 'Methane is a gas; wax is a solid.')),
      Q(P('石油分餾是利用原油各成分的哪一種性質？', 'Fractional distillation of crude oil uses which property?'),
        [P('密度大小不同', 'Different density values'), P('導電強弱不同', 'Different conductivity'), P('顏色深淺不同', 'Different color shades'), P('沸點高低不同', 'Different boiling points')], 3,
        P('原油各成分沸點不同，可用物理方法分離。', 'Crude oil fractions differ in boiling point and are separated physically.'),
        P('分餾塔不同高度溫度不同。', 'Temperature differs along the tower.')),
      Q(P('石油分餾塔各層收集到的汽油、柴油屬於哪一類物質？', 'What kind of matter are petrol and diesel from the tower?'),
        [P('仍屬於混合物', 'Still alkane mixtures'), P('純粹的化合物', 'Single pure compounds'), P('單一元素物質', 'Pure single elements'), P('無機鹽類溶液', 'Aqueous salt solutions')], 0,
        P('每一層是在一段沸點範圍內凝結的多種烴類，故產物皆為混合物。', 'Each fraction condenses over a temperature range, so every fraction is a mixture.'),
        P('汽油裡同時含有多種碳數相近的烷類。', 'Gasoline mixes several alkanes of similar boiling points.'))
    ],

    '#tab2': [
      Q(P('烴類在氧氣充足時完全燃燒，產物必為什麼？', 'What does a hydrocarbon form on complete combustion?'),
        [P('一氧化碳與水', 'Carbon monoxide and water'), P('二氧化碳與水', 'Carbon dioxide and water'), P('碳粒與水蒸氣', 'Black soot and water gas'), P('二氧化碳與氫', 'Carbon dioxide and H₂ gas')], 1,
        P('烴類完全燃燒時火焰呈藍色，必產生二氧化碳與水。', 'Complete burning gives a blue flame and forms carbon dioxide and water.'),
        P('碳和氫完全氧化各生成穩定氧化物。', 'Carbon and hydrogen each form their full oxide.')),
      Q(P('本生燈空氣孔關閉時，火焰為什麼呈黃色並冒黑煙？', 'With the air hole closed, why is the flame yellow and sooty?'),
        [P('空氣太多，燃燒太完全', 'Too much air; complete burning'), P('空氣不足，燃燒不完全', 'Low airflow; incomplete burning'), P('瓦斯不足，燃燒太完全', 'Low gas flow; complete burning'), P('瓦斯太多，燃燒太完全', 'Excessive gas; complete burning')], 1,
        P('空氣不足時燃燒不完全，熾熱碳粒發黃光並冒黑煙，且產生有毒 CO。', 'With too little air, unburnt carbon glows yellow as soot and toxic CO forms.'),
        P('打開空氣孔混入空氣後火焰會變藍。', 'Opening the air hole turns the flame blue.')),
      Q(P('管線輸送的「天然氣」主要成分是什麼？', 'What is the main component of piped natural gas?'),
        [P('丙烷分子', 'Propane C₃H₈'), P('乙烷分子', 'Ethane C₂H₆'), P('甲烷分子', 'Methane CH₄'), P('丁烷分子', 'Butane C₄H₁₀')], 2,
        P('天然氣主要成分是甲烷 CH₄，另含少量乙烷。', 'Natural gas is mainly methane CH₄, with a little ethane.'),
        P('碳數最少、最簡單的烷類。', 'The simplest 1-carbon alkane.')),
      Q(P('桶裝瓦斯（液化石油氣 LPG）主要含有哪些成分？', 'What does bottled LPG mainly contain?'),
        [P('丙烷與丁烷', 'Propane and butane'), P('甲烷與乙烷', 'Methane and ethane'), P('辛烷與壬烷', 'Octane and nonane'), P('乙烯與乙炔', 'Ethene and ethyne')], 0,
        P('液化石油氣主要是丙烷 C₃H₈ 與丁烷 C₄H₁₀，加壓液化裝入鋼瓶。', 'LPG is mainly propane C₃H₈ and butane C₄H₁₀, liquefied under pressure.'),
        P('鋼瓶裡裝的是三碳與四碳烷類。', 'Cylinders hold C₃ and C₄ alkanes.')),
      Q(P('加油站 92、95、98 無鉛汽油的號碼代表什麼意義？', 'What do 92, 95 and 98 on unleaded gasoline indicate?'),
        [P('汽油的含碳比例', 'Carbon share of the fuel'), P('汽油的沸點高低', 'Boiling point of petrol'), P('抗爆震能力指標', 'Knock resistance rating'), P('汽油的含水比例', 'Water share in the fuel')], 2,
        P('號碼為辛烷值，代表抗爆震能力相當於含 92%、95%、98% 異辛烷。', 'The octane number indicates knock resistance matching 92%, 95% or 98% isooctane.'),
        P('將異辛烷抗爆震能力定為 100。', 'Isooctane is defined as 100.'))
    ],

    '#tab3': [
      Q(P('乙醇（C₂H₅OH）的水溶液為什麼呈中性且不導電？', 'Why is aqueous ethanol neutral and non-conducting?'),
        [P('−OH 完全解離成離子', '−OH fully splits into ions'), P('−OH 釋放大量的 H⁺', '−OH releases plenty of H⁺'), P('−OH 不會解離出離子', '−OH does not split to ions'), P('−OH 釋放大量的 OH⁻', '−OH releases plenty of OH⁻')], 2,
        P('醇類的 −OH 是官能基而非氫氧根離子，在水中不解離，呈中性不導電。', 'An alcohol’s −OH does not ionize in water, so the solution is neutral and non-conducting.'),
        P('不解離就沒有自由移動的離子。', 'Without ionization there are no free ions.')),
      Q(P('醫院常選用濃度約 75% 的乙醇水溶液作為什麼用途？', 'What is 75% aqueous ethanol widely used for?'),
        [P('調製廚房食用醋', 'Seasoning table vinegar'), P('穿透細菌來殺菌', 'Disinfecting skin well'), P('合成螞蟻的蟻酸', 'Making ant formic acid'), P('調配工業用木精', 'Making wood spirit dye')], 1,
        P('70～75% 乙醇能穿透細菌蛋白質外殼使內部變性，殺菌效果最佳。', '70–75% ethanol penetrates bacterial coats to denature inner proteins best.'),
        P('防疫期間最常見的清潔噴霧。', 'Common medical disinfectant spray.')),
      Q(P('乙酸（CH₃COOH）一個分子中總共含有幾個碳原子？', 'How many carbon atoms are in one CH₃COOH molecule?'),
        [P('共有 1 個碳', '1 carbon atom'), P('共有 3 個碳', '3 carbon atoms'), P('共有 4 個碳', '4 carbon atoms'), P('共有 2 個碳', '2 carbon atoms')], 3,
        P('別漏算 −COOH 裡的碳：前面 CH₃ 有 1 個碳、羧基 COOH 有 1 個碳，共 2 個碳。', 'Count both carbons: 1 in CH₃ plus 1 inside −COOH gives 2 carbons.'),
        P('連官能基 −COOH 裡面的碳也要算進去。', 'Include the carbon inside −COOH.')),
      Q(P('同濃度的醋酸（乙酸）與稀鹽酸比較，下列何者正確？', 'Comparing equal-molarity acetic acid and HCl, which is true?'),
        [P('醋酸部分解離，屬弱酸', 'Acetic partly ionizes: weak'), P('醋酸完全解離，屬強酸', 'Acetic fully ionizes: strong'), P('鹽酸部分解離，屬弱酸', 'HCl partly ionizes: weak acid'), P('兩者解離程度完全相同', 'Both ionize to equal degree')], 0,
        P('有機酸含有 −COOH，在水中僅少部分解離出 H⁺，屬於弱酸與弱電解質。', 'Organic acids (−COOH) ionize only slightly in water, making them weak acids.'),
        P('導電測試時醋酸只讓燈泡微亮。', 'Vinegar makes the conductivity bulb glow only dimly.')),
      Q(P('純乙酸在 16.7°C 以下會凝結成冰狀固體，俗稱什麼？', 'Pure acetic acid freezes below 16.7°C. What is it called?'),
        [P('俗稱木精酸', 'Wood spirit vinegar'), P('俗稱冰醋酸', 'Glacial acetic acid'), P('俗稱乾冰酸', 'Dry-ice organic acid'), P('俗稱蟻酸液', 'Liquid formic acid')], 1,
        P('無水純乙酸熔點為 16.7°C，冬天常凝固成冰狀固體，故俗稱冰醋酸。', 'Pure anhydrous acetic acid freezes at 16.7°C into ice-like crystals, called glacial acetic acid.'),
        P('外觀像結冰的醋酸。', 'Its name refers to ice-like crystals.'))
    ],

    '#tab4': [
      Q(P('酯化反應是由哪兩類物質脫去水分子生成酯類？', 'Which two families react to form an ester plus water?'),
        [P('有機酸與烷類', 'Organic acid and alkane'), P('醇類與直鏈烷', 'Alcohol and straight alkane'), P('有機酸與醇類', 'Organic acid and alcohol'), P('芳香烴與純水', 'Aromatic hydrocarbon & water')], 2,
        P('有機酸（R−COOH）＋ 醇類（R′−OH）⇌ 酯類（R−COO−R′）＋ 水。', 'Organic acid + alcohol ⇌ ester + water.'),
        P('例如乙酸加上戊醇生成乙酸戊酯。', 'Think of acetic acid reacting with pentanol.')),
      Q(P('酯化反應實驗中加入數滴「濃硫酸」的主要功能為何？', 'What roles does concentrated H₂SO₄ play in esterification?'),
        [P('兼作催化劑與脫水劑', 'Catalyst and water absorber'), P('兼作氧化劑與漂白劑', 'Oxidant and bleaching agent'), P('兼作指示劑與冷卻劑', 'Indicator and cooling agent'), P('兼作中和劑與還原劑', 'Neutralizer and reductant')], 0,
        P('濃硫酸既當催化劑加快反應速率，又當脫水劑吸走生成的水以促進酯生成。', 'Concentrated H₂SO₄ speeds up the reaction and absorbs water to boost ester yield.'),
        P('它能加快反應又能強烈吸水。', 'It both accelerates the rate and absorbs H₂O.')),
      Q(P('酯化實驗為什麼要採用「熱水浴（隔水加熱）」？', 'Why do we heat the esterification tube in a hot-water bath?'),
        [P('醇與酯易揮發且易燃', 'Reagents are flammable'), P('濃硫酸遇熱水會結冰', 'Sulfuric acid freezes up'), P('只有冷水才能當催化', 'Water acts as catalyst'), P('玻璃試管無法耐高溫', 'Glass tubes melt easily')], 0,
        P('反應物醇類與產物酯類皆易揮發且易燃，隔水加熱可避免起火並均勻受熱。', 'Alcohols and esters are volatile and flammable; a water bath heats evenly and safely.'),
        P('有機溶劑不能直接接觸明火。', 'Keep volatile organic vapours away from open flames.')),
      Q(P('乙酸與戊醇在濃硫酸催化下反應，生成的酯具有什麼氣味？', 'What aroma does the ester from acetic acid and pentanol have?'),
        [P('濃郁香蕉果香', 'Sweet ripe banana scent'), P('刺鼻嗆人酸味', 'Sharp sour vinegar odor'), P('腐敗臭雞蛋味', 'Rotten egg sulfur smell'), P('嗆鼻氨水氣味', 'Pungent ammonia fumes')], 0,
        P('乙酸與戊醇反應生成「乙酸戊酯」（俗稱香蕉油），具有濃郁香蕉香。', 'Acetic acid plus pentanol forms pentyl acetate, famous for its banana scent.'),
        P('俗稱「香蕉油」的果香酯類。', 'Often nicknamed banana oil.')),
      Q(P('酯化反應結束後將混合液倒入冷水，酯類會出現在哪裡？', 'When the product mixture is poured into cold water, where is the ester?'),
        [P('易溶於水且沉在杯底', 'Dissolves and sinks below'), P('均勻溶解在整杯水中', 'Dissolves evenly in water'), P('難溶於水且沉在杯底', 'Insoluble and sinks below'), P('難溶於水且浮在水面', 'Insoluble, floating above')], 3,
        P('酯類難溶於水且密度比水小，會浮在冷水上層形成具花果香的油狀層。', 'Esters are insoluble and less dense than water, floating on top as a fragrant oily layer.'),
        P('酯類密度比水小，不會溶進水裡。', 'Esters are lighter than water and do not dissolve.'))
    ],

    '#tab5': [
      Q(P('生物體內的脂肪與油（三酸甘油酯）屬於哪一類有機物？', 'To which organic family do biological fats and oils belong?'),
        [P('大分子的醇類', 'Large alcohol molecules'), P('大分子的烴類', 'Large alkane molecules'), P('大分子的酯類', 'Large ester compounds '), P('大分子有機酸', 'Large ketone compounds')], 2,
        P('油脂由 1 分子甘油（丙三醇）與 3 分子脂肪酸酯化而成，屬大分子酯類。', 'Fats and oils form from glycerol plus three fatty acids, so they are large esters.'),
        P('學名叫三酸甘油「酯」。', 'Triglycerides contain three ester linkages.')),
      Q(P('豬油、牛油等動物性脂肪在室溫下多呈什麼狀態？為什麼？', 'What state are animal fats at room temperature, and why?'),
        [P('固態，飽和脂肪酸多', 'Solid; rich in saturated fat'), P('固態，不含任何脂肪酸', 'Solid; contains no fatty acid'), P('液態，不飽和脂肪酸多', 'Liquid; rich in unsaturated'), P('液態，飽和脂肪酸多', 'Liquid; rich in saturated fat')], 0,
        P('動物性脂肪含較多飽和脂肪酸，碳鏈筆直易緊密堆疊，室溫下呈固態。', 'Animal fats have straight saturated fatty acid chains that pack into a solid at 25°C.'),
        P('豬油在室溫下是凝固的固體。', 'Lard sits solid at room temperature.')),
      Q(P('大豆油、橄欖油等植物性油脂在室溫下呈液態的原因為何？', 'Why are plant oils such as olive oil liquid at room temperature?'),
        [P('不含碳元素與氫元素', 'Contains no C or H atom'), P('完全由甲烷氣體組成', 'Composed of methane gas'), P('易溶於水且完全解離', 'Fully ionized in water'), P('含較多不飽和脂肪酸', 'Rich in unsaturated fat')], 3,
        P('植物油富含不飽和脂肪酸，雙鍵使碳鏈彎折不易堆疊，室溫下呈液態。', 'Plant oils have bent unsaturated fatty acid chains that stay liquid at room temp.'),
        P('雙鍵彎折讓分子間留有空隙。', 'Double-bond kinks keep chains from packing tightly.')),
      Q(P('甲酸（蟻酸，HCOOH）常存在於何處？被叮咬可用何者中和？', 'Where is formic acid found, and what neutralizes its sting?'),
        [P('螞蟻毒液；塗氨水中和', 'Ant venom; ammonia wash'), P('食用白醋；塗濃硫酸液', 'Table vinegar; sulfuric'), P('桶裝瓦斯；塗食鹽水液', 'Bottled LPG; salt water'), P('沙拉油中；塗純酒精液', 'Salad oil; pure ethanol')], 0,
        P('螞蟻與蜜蜂叮咬會分泌甲酸（蟻酸），可塗弱鹼性的氨水酸鹼中和。', 'Ant and bee stings inject formic acid, which weak alkaline ammonia water neutralizes.'),
        P('酸性的蟻酸要用弱鹼性物質中和。', 'Neutralize an acidic sting with a mild base.')),
      Q(P('有正己烷、乙醇、乙酸、乙酸戊酯四瓶無色液體，哪一瓶能使藍色石蕊試紙變紅？', 'Among hexane, ethanol, acetic acid and pentyl acetate, which turns blue litmus red?'),
        [P('乙酸（有機酸）', 'Acetic acid (acid)'), P('乙醇（醇類）', 'Ethanol (alcohol)'), P('正己烷（烴類）', 'Hexane (hydrocarbon)'), P('乙酸戊酯（酯）', 'Pentyl acetate (ester)')], 0,
        P('四大家族中只有含 −COOH 的「有機酸（乙酸）」會解離出 H⁺ 使藍色石蕊變紅！', 'Only organic acids (−COOH) release H⁺ ions in water and turn blue litmus red!'),
        P('烴、醇、酯皆為中性。', 'Hydrocarbons, alcohols and esters are all neutral.'))
    ]
  });
})();
