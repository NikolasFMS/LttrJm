import React, { useState } from 'react';
import { X, Check, AlertTriangle, HelpCircle, Star, Sparkles, BookOpen } from 'lucide-react';
import { Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';

interface RulesModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, lang, onClose }) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState<'discussion' | 'tokens' | 'nonplayers' | 'bonus' | 'scoring'>('discussion');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.ruleTipsTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 px-4 bg-stone-50 dark:bg-stone-900/50 overflow-x-auto gap-2 py-2">
          {[
            { id: 'discussion', label: lang === 'ru' ? 'Обсуждение' : 'Discussion' },
            { id: 'tokens', label: lang === 'ru' ? 'Жетоны' : 'Tokens' },
            { id: 'nonplayers', label: lang === 'ru' ? 'Неигровые' : 'Non-players' },
            { id: 'bonus', label: lang === 'ru' ? 'Бонусные' : 'Bonus' },
            { id: 'scoring', label: lang === 'ru' ? 'Подсчёт очков' : 'Scoring' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[36px] ${
                activeTab === tab.id
                  ? 'bg-rose-600 text-white'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-stone-700 dark:text-stone-300">
          {activeTab === 'discussion' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {t.discussionRulesTitle}
              </h3>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-xl space-y-2">
                <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{t.canSay}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-emerald-900 dark:text-emerald-200">
                  <li>{t.canSay1}</li>
                  <li>{t.canSay2}</li>
                  <li>{t.canSay3}</li>
                  <li>{t.canSay4}</li>
                  <li>{t.canSay5}</li>
                </ul>
              </div>

              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl space-y-2">
                <div className="font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>{t.cannotSay}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-rose-900 dark:text-rose-200">
                  <li>{t.cannotSay1}</li>
                  <li>{t.cannotSay2}</li>
                  <li>{t.cannotSay3}</li>
                  <li>{t.cannotSay4}</li>
                  <li>{t.cannotSay5}</li>
                </ul>
              </div>

              <div className="p-3 bg-stone-100 dark:bg-stone-800 rounded-xl">
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'ru' ? 'Джокер (*): ' : 'Wildcard (*): '}
                </span>
                {t.wildcardRuleDesc}
              </div>
            </div>
          )}

          {activeTab === 'tokens' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {lang === 'ru' ? 'Правила жетонов подсказок (Цветок подготовки)' : 'Clue Token Rules (Setup Card)'}
              </h3>
              {lang === 'ru' ? (
                <>
                  <p>
                    <strong>Красные жетоны:</strong> При 4–6 игроках каждый игрок обязан взять красный жетон, когда даёт свою <em>первую</em> подсказку в игре (при 3 игроках — первые 2 подсказки, при 2 игроках — первые 3).
                  </p>
                  <p>
                    <strong>Зеленые жетоны:</strong> После того как игрок уже потратил свой красный жетон, за каждую следующую подсказку он берет зелёный жетон с лепестков цветка.
                  </p>
                  <p>
                    <strong>Центр цветка:</strong> Жетон в центре цветка заблокирован в начале игры. Он становится доступным только когда <strong>все красные жетоны разобраны</strong> (то есть каждый игрок дал свою обязательную подсказку)!
                  </p>
                  <p>
                    <strong>Окончание игры:</strong> Игра завершается, когда перед следующим раундом не осталось доступных жетонов, либо если игроки решили, что им больше не нужны подсказки.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Red Tokens:</strong> With 4–6 players, every player must take a red token when giving their <em>first</em> clue (with 3 players: first 2 clues, with 2 players: first 3 clues).
                  </p>
                  <p>
                    <strong>Green Tokens:</strong> After an author has used their red token quota, any subsequent clue takes a green token from the leaves of the setup card.
                  </p>
                  <p>
                    <strong>Center Flower Token:</strong> The token in the center is locked at start. It unlocks only once <strong>all red tokens have been claimed</strong> (ensuring every player contributed a clue)!
                  </p>
                  <p>
                    <strong>End of Game:</strong> The game ends when no clue tokens remain for the next round, or when players agree they have deduced enough letters.
                  </p>
                </>
              )}
            </div>
          )}

          {activeTab === 'nonplayers' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {lang === 'ru' ? 'Виртуальные (неигровые) подставки' : 'Non-player Dummy Stands'}
              </h3>
              {lang === 'ru' ? (
                <>
                  <p>
                    В Letter Jam всегда используется ровно <strong>6 подставок</strong>. Если игроков меньше 6, остальные места занимают виртуальные подставки.
                  </p>
                  <p>
                    1. Карты на неигровых подставках видны сразу всем игрокам и могут использоваться в любой подсказке.
                  </p>
                  <p>
                    2. Если неигровая карта была использована в подсказке, в конце раунда она <strong>сбрасывается</strong>, и открывается верхняя карта из её стопки.
                  </p>
                  <p>
                    3. Когда стопка неигрового игрока полностью опустеет, открывается спрятанный под ней <strong>зелёный жетон подсказки</strong> — команда получает дополнительную подсказку!
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Letter Jam always uses exactly <strong>6 stands</strong>. If playing with fewer than 6 players, dummy stands fill the remaining seats.
                  </p>
                  <p>
                    1. Cards in dummy stands are face-up and visible to everyone at the table.
                  </p>
                  <p>
                    2. When a dummy card is used in a clue, at the end of the round it is <strong>discarded</strong> and the next card from its stack is placed face-up.
                  </p>
                  <p>
                    3. When a dummy stack is completely exhausted, the hidden <strong>green clue token</strong> underneath is unlocked and added to the flower!
                  </p>
                </>
              )}
            </div>
          )}

          {activeTab === 'bonus' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {lang === 'ru' ? 'Бонусные буквы' : 'Bonus Letters'}
              </h3>
              {lang === 'ru' ? (
                <>
                  <p>
                    Когда игрок отгадал все свои карты слова, он переворачивает последнюю карту и тянет <strong>новую карту из общей колоды</strong> на свою подставку.
                  </p>
                  <p>
                    Когда кто-то использует эту карту в подсказке, игрок может попытаться <strong>отгадать её вслух</strong>:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Если отгадал правильно — карта становится <strong>бонусной буквой</strong> для всей команды (кладется рядом с джокером) и приносит +1 очко в финале!</li>
                    <li>Если ошибся — карта просто сбрасывается.</li>
                  </ul>
                  <p>В любом случае игрок тянет следующую карту из колоды.</p>
                </>
              ) : (
                <>
                  <p>
                    Once a player has deduced all their secret word cards, they tip down their last card and draw a <strong>new card from the deck</strong> onto their stand.
                  </p>
                  <p>
                    When another player uses this letter in a clue, the player attempts to <strong>guess it out loud</strong>:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>If correct: the card becomes a <strong>team bonus letter</strong> placed by the wildcard and awards +1 point!</li>
                    <li>If incorrect: the card is discarded.</li>
                  </ul>
                  <p>Either way, the player draws another card from the deck.</p>
                </>
              )}
            </div>
          )}

          {activeTab === 'scoring' && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {lang === 'ru' ? 'Официальный подсчёт очков и уровни победы' : 'Official Scoring & Victory Tiers'}
              </h3>
              <div className="p-3 bg-stone-100 dark:bg-stone-800 rounded-xl space-y-2">
                {lang === 'ru' ? (
                  <>
                    <div>• Каждое правильно составленное слово: <strong>длина × 3 очка</strong>.</div>
                    <div>• Плюс <strong>1 очко</strong> за каждую букву сверх начальной длины (с помощью бонусов/джокера).</div>
                    <div>• Плюс <strong>1 очко</strong> за каждый неиспользованный зелёный жетон на цветке.</div>
                    <div>• Если слово составлено с ошибкой: <strong>1 очко</strong> за каждую правильно угаданную исходную букву.</div>
                  </>
                ) : (
                  <>
                    <div>• Each correctly formed word: <strong>length × 3 points</strong>.</div>
                    <div>• Plus <strong>1 point</strong> for every letter beyond original length (via bonuses/wildcard).</div>
                    <div>• Plus <strong>1 point</strong> for each unused green token on the setup card.</div>
                    <div>• If a word has errors: <strong>1 point</strong> for each original card correctly deduced.</div>
                  </>
                )}
              </div>

              <div className="text-xs space-y-1 pt-2 font-medium">
                <div className="flex justify-between py-1 border-b border-stone-200 dark:border-stone-800">
                  <span>80+ {lang === 'ru' ? 'очков' : 'pts'}</span>
                  <span className="font-bold text-emerald-600">
                    {lang === 'ru' ? 'Пища богов (Supersweet)' : 'Supersweet (Food of the Gods)'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-200 dark:border-stone-800">
                  <span>64–79 {lang === 'ru' ? 'очков' : 'pts'}</span>
                  <span className="font-bold text-teal-600">
                    {lang === 'ru' ? 'Объедение! А можно добавки? (Delicious)' : 'Delicious! Seconds please!'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-200 dark:border-stone-800">
                  <span>48–63 {lang === 'ru' ? 'очков' : 'pts'}</span>
                  <span className="font-bold text-amber-600">
                    {lang === 'ru' ? 'Ммм, пальчики оближешь (Yummy)' : 'Yummy (Finger-licking good)'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-200 dark:border-stone-800">
                  <span>32–47 {lang === 'ru' ? 'очков' : 'pts'}</span>
                  <span className="font-bold text-orange-600">
                    {lang === 'ru' ? 'Приятна на вкус (Tasty)' : 'Tasty'}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>16–31 {lang === 'ru' ? 'очков' : 'pts'}</span>
                  <span className="font-bold text-rose-600">
                    {lang === 'ru' ? 'Есть можно (Edible)' : 'Edible'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-stone-50 dark:bg-stone-900/80 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs hover:bg-stone-800 dark:hover:bg-white transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
