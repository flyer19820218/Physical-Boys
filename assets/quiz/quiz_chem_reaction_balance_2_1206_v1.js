/* Multiple-choice practice for chem_reaction_balance_2.html (2026-12-06, V6 整課重製):
 * 題目、選項、答案、提示與原題庫（quiz_chem_reaction_balance_2_1028_v1.js，20 題）100% 相同，只是改掛到新的子分頁（#sv-*）；#sv-rates 沒有題目。
 * (original header, 2026-10-28): question, hint (shown when wrong), answer (shown when right).
 * Rendered by ../biology/lesson_quiz_static_1026_v1.js. Option order is a fixed shuffle of the order written here. */
(()=>{'use strict';
const LQ=window.LessonQuiz;if(!LQ||!LQ.addStatic)return;const {P,Q}=LQ;
LQ.addStatic('chem_reaction_balance_2',{
 '#sv-ea':[
  Q(P(`活化能（Ea）指的是什麼？`,`What does activation energy (Ea) mean?`),
   [P(`反應發生所需的最低能量`,`The least energy for reaction`),P(`反應結束後所放出的能量`,`The energy given out afterwards`),P(`反應物本身儲存的能量`,`The energy stored in reactants`),P(`生成物本身儲存的能量`,`The energy stored in products`)],0,
   P(`活化能是反應發生所需的最低能量門檻，碰撞能量要大於等於它才能打破舊鍵。`,`Activation energy is the minimum energy barrier; collisions need at least this much to break old bonds.`),
   P(`就像要「推一把」才能點火。`,`Like the push needed to ignite.`)),
  Q(P(`瓦斯與空氣一直接觸卻不會自己燃燒，是因為什麼？`,`Gas and air touch constantly yet do not ignite by themselves. Why?`),
   [P(`瓦斯與空氣完全不會反應`,`Gas and air never react at all`),P(`空氣中的氧氣含量太多`,`The air holds too much oxygen`),P(`瓦斯的分子數量太少`,`There are too few gas molecules`),P(`分子能量不足跨過活化能`,`Molecules lack the energy: Ea`)],3,
   P(`常溫下分子動能不足以超越活化能，需要火花提供能量。`,`At room temperature molecules lack the energy to pass Ea; a spark supplies it.`),
   P(`火柴要用力劃。`,`A match must be struck.`))],
 '#sv-profile':[
  Q(P(`在反應位能圖上，「山頂的高度」代表什麼？`,`On a potential energy diagram, what does the height of the peak stand for?`),
   [P(`反應熱`,`The heat of reaction`),P(`反應速率`,`The reaction rate`),P(`活化能`,`Activation energy`),P(`生成物質量`,`The mass of products`)],2,
   P(`從反應物到山頂的高度就是活化能。`,`The climb from reactants to the peak is the activation energy.`),
   P(`翻山需要能量。`,`Climbing needs energy.`)),
  Q(P(`位能圖中，生成物位置比反應物高的是哪一種反應？`,`Products sit higher than reactants on the diagram. Which reaction is it?`),
   [P(`放熱反應`,`Exothermic reaction`),P(`催化反應`,`Catalyzed reaction`),P(`吸熱反應`,`Endothermic change`),P(`可逆反應`,`Reversible reaction`)],2,
   P(`生成物能量較高，表示反應過程吸收了能量，是吸熱反應。`,`Higher-energy products mean energy was absorbed: an endothermic reaction.`),
   P(`能量是被吸收還是被釋放？`,`Was energy absorbed or released?`)),
  Q(P(`溫度升高時，能翻過活化能山頭的分子數會怎樣？`,`When temperature rises, what happens to the number of molecules that pass the peak?`),
   [P(`大幅減少`,`It decreases greatly`),P(`完全不變`,`It does not change at all`),P(`變成沒有分子`,`It drops to no molecules`),P(`大幅增加`,`It increases greatly`)],3,
   P(`升溫使動能增加，能量足夠翻山的分子數大幅上升。`,`Heating raises kinetic energy so many more molecules can cross.`),
   P(`低溫與高溫的比較實驗。`,`Compare the cold and hot runs.`))],
 '#sv-path':[
  Q(P(`催化劑的功能是什麼？`,`What does a catalyst do?`),
   [P(`改變反應活化能門檻`,`Changes the activation energy`),P(`增加反應生成物總量`,`Raises the total product made`),P(`改變反應物的種類`,`Changes the kind of reactant`),P(`改變平衡時的濃度`,`Changes the equilibrium amounts`)],0,
   P(`催化劑提供另一條途徑，改變活化能，讓反應更容易（或更難）進行。`,`A catalyst gives another route that changes the activation energy.`),
   P(`它只改變「門檻」。`,`It only changes the barrier.`))],
 '#sv-lock':[
  Q(P(`「鎖與鑰匙模型」說明催化劑具有什麼特性？`,`The lock-and-key model shows which property of catalysts?`),
   [P(`揮發性`,`Volatility`),P(`導電性`,`Conductivity`),P(`專一性`,`Specificity`),P(`延展性`,`Ductility`)],2,
   P(`只有形狀與活性位置吻合的分子才能反應，這是催化劑的專一性。`,`Only molecules that fit the active site react: catalyst specificity.`),
   P(`鑰匙只開一把鎖。`,`A key fits only one lock.`))],
 '#sv-steps':[
  Q(P(`多步反應中，催化劑如何降低活化能峰值？`,`In a multi-step route, how does a catalyst lower the barrier?`),
   [P(`生成中間產物，一步越過更高的山`,`Forms an intermediate, one higher hill`),P(`不生成中間產物，直接增加能量`,`No intermediate, just adds energy`),P(`不生成中間產物，直接減少反應物`,`No intermediate, just removes reactant`),P(`生成中間產物，分步越過較低的山`,`Forms an intermediate, two lower hills`)],3,
   P(`催化劑 C 先與 A 形成 AC，再與 B 生成 AB 並再生 C，每一步的山峰都比原本低。`,`C first forms AC with A, then makes AB with B and is regenerated; each hill is lower than the original.`),
   P(`催化劑被再生，可以重複使用。`,`The catalyst is regenerated.`))],
 '#sv-race':[
  Q(P(`加了催化劑後，最後做出的產物總量會怎樣？`,`After adding a catalyst, what happens to the total product made?`),
   [P(`不變，只是更快到平衡`,`Same; equilibrium is sooner`),P(`增加，而且更快到平衡`,`More, and equilibrium sooner`),P(`減少，而且更晚到平衡`,`Less, and equilibrium later`),P(`增加，但更晚到平衡`,`More, but equilibrium later`)],0,
   P(`催化劑同時等量加快正逆反應，不影響平衡與理論產量，只縮短達到平衡的時間。`,`A catalyst speeds forward and reverse equally, so equilibrium and yield are unchanged, only reached sooner.`),
   P(`正反應與逆反應被同等加速。`,`Forward and reverse are sped up equally.`)),
  Q(P(`有催化劑與沒有催化劑的兩瓶可逆反應，結果比較何者正確？`,`Compare two reversible reactions, with and without a catalyst. Which is right?`),
   [P(`有催化劑的先達到平衡，產物量較多`,`Catalyzed reaches equilibrium first, more yield`),P(`沒有催化劑的先達到平衡，產物量相同`,`Uncatalyzed reaches equilibrium first, same yield`),P(`沒有催化劑的先達到平衡，產物量較多`,`Uncatalyzed reaches equilibrium first, more yield`),P(`有催化劑的先達到平衡，產物量相同`,`Catalyzed reaches equilibrium first, same yield`)],3,
   P(`催化劑讓平衡更早達成，但最終濃度與產量相同。`,`The catalyst gets equilibrium sooner, but final concentrations and yield are the same.`),
   P(`最終產量不受催化劑影響。`,`Final yield is unaffected.`))],
 '#sv-mno2':[
  Q(P(`催化劑是否只能加速反應？`,`Can catalysts only speed reactions up?`),
   [P(`不是，還有減慢的抑制劑`,`No, inhibitors can slow it too`),P(`是，不可能有減慢反應的`,`Yes, none can slow a reaction`),P(`是，減慢的叫做催化劑`,`Yes, slowing ones are catalysts`),P(`不是，但抑制劑會增加產量`,`No, but inhibitors raise yield`)],0,
   P(`負催化劑（抑制劑）可減慢反應，例如雙氧水加入甘油或磷酸以利保存。`,`Negative catalysts (inhibitors) slow reactions, e.g. glycerol or phosphoric acid in peroxide for storage.`),
   P(`想想雙氧水如何保存。`,`Think of how peroxide is stored.`)),
  Q(P(`線香測試中，加了二氧化錳的雙氧水為什麼能使線香復燃？`,`Why does a glowing splint relight in peroxide with MnO₂?`),
   [P(`分解產生大量氧氣`,`It releases a lot of oxygen`),P(`分解產生大量氫氣`,`It releases a lot of hydrogen`),P(`分解產生大量氮氣`,`It releases a lot of nitrogen`),P(`分解產生大量二氧化碳`,`It releases a lot of CO₂`)],0,
   P(`2 H₂O₂ → 2 H₂O ＋ O₂，二氧化錳使氧氣大量生成，助燃使線香復燃。`,`2 H₂O₂ → 2 H₂O + O₂; MnO₂ speeds oxygen release, which relights the splint.`),
   P(`什麼氣體助燃？`,`Which gas supports burning?`))],
 '#sv-reuse':[
  Q(P(`雙氧水加入二氧化錳後，二氧化錳在反應前後有什麼變化？`,`After MnO₂ is added to hydrogen peroxide, what happens to the MnO₂?`),
   [P(`質量減少且性質改變`,`Mass drops and chemistry changes`),P(`質量增加且性質改變`,`Mass rises and chemistry changes`),P(`質量化學性質都不變`,`Mass and chemistry are unchanged`),P(`質量不變但性質改變`,`Mass same but chemistry changes`)],2,
   P(`催化劑不被淨消耗：過濾秤重質量相同，且可再次使用。`,`A catalyst is not consumed: filtered and weighed it has the same mass and works again.`),
   P(`過濾、秤重、再用一次。`,`Filter, weigh, reuse.`)),
  Q(P(`為什麼只需要加入極微量的催化劑，就能產生很大的效果？`,`Why does a tiny amount of catalyst work so well?`),
   [P(`催化劑會不斷複製自己的數量`,`It keeps copying its own amount`),P(`催化劑會變成更多的反應物`,`It turns into more reactant`),P(`催化劑能夠消耗掉生成物`,`It consumes the products`),P(`催化劑會再生而重複使用`,`It regenerates to be reused`)],3,
   P(`催化劑釋放產物後自動再生，重新投入下一個循環，所以少量即可。`,`It is regenerated after releasing products and enters the next cycle, so a little goes a long way.`),
   P(`再生，再投入。`,`Regenerate, reuse.`)),
  Q(P(`催化劑在反應速率上有什麼侷限？`,`What limits a catalyst’s effect on rate?`),
   [P(`反應物飽和後，速率不再等比上升`,`At saturation, rate stops rising`),P(`反應物濃度飽和後，速率會等比下降`,`At saturation, rate falls in step`),P(`加越多催化劑，速率永遠等比上升`,`More catalyst always raises rate`),P(`加越多催化劑，速率永遠等比下降`,`More catalyst always lowers rate`)],0,
   P(`若反應物濃度已達瓶頸，再盲目增加催化劑，速率也不會等比例上升。`,`Once reactant concentration is the bottleneck, adding more catalyst does not raise the rate proportionally.`),
   P(`還有別的條件限制。`,`Another condition limits it.`))],
 '#sv-enzyme':[
  Q(P(`雙氧水擦在傷口上會冒白泡，是因為什麼？`,`Why does hydrogen peroxide bubble on a wound?`),
   [P(`血液過氧化氫酶催化分解`,`Catalase in blood breaks it down`),P(`血液中的澱粉酶催化分解`,`Amylase in blood breaks it down`),P(`皮膚中的鐵粉催化分解`,`Iron powder in skin breaks it down`),P(`皮膚中的二氧化錳催化分解`,`MnO₂ in skin breaks it down`)],0,
   P(`過氧化氫酶（Catalase）催化 H₂O₂ 分解成水與氧氣，產生氧氣泡。`,`Catalase breaks H₂O₂ into water and oxygen, making bubbles.`),
   P(`傷口的血液含有酵素。`,`Blood at a wound contains enzymes.`)),
  Q(P(`醃牛肉時加鳳梨能使肉變嫩，是因為什麼？`,`Why does pineapple tenderize beef?`),
   [P(`鳳梨中的酵素催化澱粉分解`,`Its enzyme splits the starch`),P(`鳳梨中的糖直接使肉變硬`,`Its sugar toughens the meat`),P(`鳳梨酵素催化蛋白質分解`,`Its enzyme cuts the proteins`),P(`鳳梨中的水使肉變得稀釋`,`Its water dilutes the meat`)],2,
   P(`鳳梨含蛋白質分解酶，把肉的蛋白質切短，肉就變嫩。`,`Pineapple holds protease that cuts meat proteins shorter, tenderizing it.`),
   P(`肉的主要成分是蛋白質。`,`Meat is mostly protein.`)),
  Q(P(`唾液中的澱粉酶在體溫下能做什麼？`,`What does salivary amylase do at body temperature?`),
   [P(`把蛋白質水解成胺基酸`,`Hydrolyzes protein into amino acids`),P(`把澱粉水解成麥芽糖`,`Hydrolyzes starch into maltose`),P(`把脂肪水解成脂肪酸`,`Hydrolyzes fat into fatty acids`),P(`把麥芽糖合成為澱粉`,`Joins maltose back into starch`)],1,
   P(`生物體內的酵素是高效且專一的催化劑，澱粉酶專門分解澱粉。`,`Enzymes are efficient, specific catalysts; amylase breaks down starch.`),
   P(`澱粉酶的名字有「澱粉」。`,`"Amylase" hints at starch.`))],
 '#sv-converter':[
  Q(P(`汽機車的觸媒轉化器主要含有什麼成分？有什麼功能？`,`What is in a car catalytic converter and what does it do?`),
   [P(`鐵、銅、鋅，將無毒廢氣轉為有毒`,`Fe, Cu, Zn; turns safe exhaust toxic`),P(`鉑、鈀、銠，將無毒廢氣轉為有毒`,`Pt, Pd, Rh; turns safe exhaust toxic`),P(`鉑、鈀、銠，將有毒廢氣轉為無害`,`Pt, Pd, Rh; makes toxic gas harmless`),P(`鐵、銅、鋅，將有毒廢氣轉為無害`,`Fe, Cu, Zn; turns toxic exhaust safe`)],2,
   P(`鉑、鈀、銠催化 CO、NOx 轉為無害的 CO₂、H₂O、N₂。`,`Pt, Pd and Rh catalyze CO and NOx into harmless CO₂, H₂O and N₂.`),
   P(`貴金屬。`,`Precious metals.`))],
 '#sv-haber':[
  Q(P(`工業合成氨（哈柏法）使用什麼作為催化劑？`,`What catalyst is used in industrial ammonia synthesis (Haber process)?`),
   [P(`鉑、鈀或銠`,`Platinum, palladium or rhodium`),P(`二氧化錳粉末`,`Manganese dioxide powder`),P(`澱粉酶或接觸酶`,`Amylase and catalase enzymes`),P(`鐵粉或氧化鐵`,`Iron powder or iron oxide`)],3,
   P(`N₂ ＋ 3 H₂ ⇌ 2 NH₃ 以鐵或氧化鐵為催化劑，使大規模生產可行。`,`Fe or iron oxide catalyzes N₂ + 3 H₂ ⇌ 2 NH₃ and makes mass production possible.`),
   P(`這是一種便宜、常見的金屬材料。`,`A cheap and common metal material.`))]
});
})();
