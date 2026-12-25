import { useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Modal, PageHead, Stamp } from "../components";
import { LOAN_AMOUNT, LOAN_MESSAGES, MENU } from "../data";
import { useApp, type OrderLine, type OrderRecord } from "../state";
import { cls, formatKits, kitWord, pickOne } from "../utils";

export function BuffetPage() {
  const { state, update, pushToast, celebrate } = useApp();
  const [receipt, setReceipt] = useState<OrderRecord | null>(null);
  const trayRef = useRef<HTMLElement>(null);

  const lines = useMemo<OrderLine[]>(
    () =>
      MENU.flatMap((item) => {
        const qty = state.tray[item.id] ?? 0;
        return qty > 0 ? [{ id: item.id, name: item.name, price: item.price, qty }] : [];
      }),
    [state.tray],
  );
  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0);
  const need = Math.max(0, total - state.wallet);

  const changeQty = (id: string, delta: number) => {
    update((prev) => {
      const next = Math.max(0, (prev.tray[id] ?? 0) + delta);
      const tray = { ...prev.tray };
      if (next === 0) delete tray[id];
      else tray[id] = next;
      return { tray };
    });
  };

  const clearTray = () => {
    update({ tray: {} });
    pushToast("Поднос очищен. Доширак мысленно вернулся на полку 24/7 и немного обиделся.", "🧹");
  };

  const borrow = () => {
    update((prev) => ({ wallet: prev.wallet + LOAN_AMOUNT, debt: prev.debt + LOAN_AMOUNT }));
    pushToast(pickOne(LOAN_MESSAGES), "💸");
  };

  const checkout = () => {
    if (lines.length === 0) return;
    if (total > state.wallet) {
      pushToast("Не хватает китов. Тётя Валя уже открывает блокнот — лучше попросите у неё взаймы. Она даст под честное слово.", "👛");
      return;
    }
    const order: OrderRecord = {
      number: `Б-${1001 + state.orders.length}`,
      lines,
      total,
      createdAt: Date.now(),
    };
    update((prev) => ({
      orders: [order, ...prev.orders],
      wallet: prev.wallet - total,
      tray: {},
    }));
    if (state.orders.length === 0) celebrate();
    setReceipt(order);
  };

  return (
    <div className="page page-buffet">
      <div className="container">
        <PageHead
          kicker="Госбуфет «Сикс-Севевен» · 24/7"
          title={
            <>
              Вкус <span className="title-underline">6 + 7</span>
            </>
          }
          lead="Единственный госбуфет, который работает 24/7 и открывается даже во сне. Здесь кормят борщом из шести ингредиентов и семи ложек сметаны, дошираком в ипотеку и пиццей «Голая правда» без цензуры. Собирайте поднос, следите за кошельком и не спорьте с тётей Валей: она здесь кассир, санинспектор и судьба."
          note={
            <div className="buffet-note">
              <Stamp tone="wine" rotate={-5}>
                Санитарный день — никогда
              </Stamp>
              <div className="buffet-note-stats">
                <p>
                  <strong>{MENU.length}</strong>
                  <span>блюд в меню</span>
                </p>
                <p>
                  <strong>{state.orders.length}</strong>
                  <span>ваших заказов</span>
                </p>
              </div>
              <p>Средний чек — 6 или 7. Жалоб на рассол — ноль. Тётя Валя не считается: она не жалуется, она оценивает.</p>
            </div>
          }
        />

        <div className="buffet-layout">
          <div className="buffet-menu">
            <div className="buffet-menu-head">
              <div>
                <span className="small-tag">Меню на все времена</span>
                <h2>Что сегодня на подносе</h2>
              </div>
              <p>
                Цены в китах. 6 + 7 = 67, сметана — по талону у Черемши. Если блюдо закончилось, значит, его унёс Канье.
                Он сказал «вот-вот вернусь». Он говорил это два года назад.
              </p>
            </div>

            <div className="menu-list">
              {MENU.map((item) => {
                const qty = state.tray[item.id] ?? 0;
                return (
                  <article key={item.id} className={cls("menu-item", qty > 0 && "is-in-tray")}>
                    <div className={`dish-icon dish-icon--${item.tint}`} aria-hidden="true">
                      <span>{item.emoji}</span>
                    </div>
                    <div className="menu-item-copy">
                      <div className="menu-item-title">
                        <h3>{item.name}</h3>
                        {item.tag ? <span className="dish-tag">{item.tag}</span> : null}
                      </div>
                      <p>{item.desc}</p>
                    </div>
                    <div className="menu-item-order">
                      <span className="dish-price">
                        <strong>{item.price.toLocaleString("ru-RU")}</strong> {kitWord(item.price)}
                      </span>
                      {qty > 0 ? (
                        <div className="qty-control" aria-label={`Количество: ${item.name}`}>
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, -1)}
                            aria-label={`Убрать одну порцию: ${item.name}`}
                          >
                            <Minus size={16} />
                          </button>
                          <span aria-live="polite">{qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, 1)}
                            aria-label={`Добавить ещё порцию: ${item.name}`}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--butter btn--sm menu-add"
                          onClick={() => changeQty(item.id, 1)}
                        >
                          <Plus size={16} aria-hidden="true" /> Добавить
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside ref={trayRef} className="tray" aria-label="Ваш поднос и заказ">
            <div className="tray-head">
              <span className="tray-emoji" aria-hidden="true">
                🧺
              </span>
              <div>
                <span className="small-tag">Ваш поднос</span>
                <h2>Заказ в буфете</h2>
              </div>
            </div>

            {lines.length === 0 ? (
              <p className="tray-empty">
                Пока пусто. Добавьте доширак «Ипотечный» — с него принято начинать взрослую жизнь. Тётя Валя уже открыла блокнот.
              </p>
            ) : (
              <ul className="tray-list">
                {lines.map((line) => (
                  <li key={line.id}>
                    <div>
                      <strong>{line.name}</strong>
                      <small>
                        {formatKits(line.price)} × {line.qty}
                      </small>
                    </div>
                    <span>{formatKits(line.price * line.qty)}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="tray-summary">
              <div className="tray-total">
                <span>Итого</span>
                <strong>{formatKits(total)}</strong>
              </div>
              <div className="tray-wallet">
                <span>В кошельке: {formatKits(state.wallet)}</span>
                {state.debt > 0 ? <span>Долг тёте Вале: {formatKits(state.debt)}</span> : null}
              </div>
            </div>

            {lines.length > 0 && need > 0 ? (
              <div className="tray-warning" role="alert">
                <p>
                  Не хватает {formatKits(need)}. Тётя Валя готова занять {LOAN_AMOUNT} китов под честное слово. Проверять она его
                  не будет — ей и так всё ясно. Блокнот уже потерян, но долг — нет.
                </p>
                <button type="button" className="btn btn--butter btn--sm" onClick={borrow}>
                  Занять {LOAN_AMOUNT} китов у тёти Вали
                </button>
              </div>
            ) : null}

            <button
              type="button"
              className="btn btn--primary btn--lg tray-checkout"
              onClick={checkout}
              disabled={lines.length === 0 || need > 0}
            >
              {lines.length === 0 ? "Оформить заказ" : `Оформить заказ · ${formatKits(total)}`}
            </button>

            <div className="tray-actions">
              <button type="button" className="tray-clear" onClick={clearTray} disabled={lines.length === 0}>
                Очистить поднос
              </button>
              <span>Позиций на подносе: {itemCount}</span>
            </div>

            <p className="tray-note">
              Оплата — китами. Курс: 1 кит = 1 кит. Сдача — рассолом, по желанию кассира. Кассир сегодня тётя Валя.
              Сдачи не будет. Зато будет ещё один повод вернуться.
            </p>

            {state.orders.length > 0 ? (
              <details className="order-history">
                <summary>История ваших заказов ({state.orders.length})</summary>
                <ul>
                  {state.orders.slice(0, 5).map((order) => (
                    <li key={order.number}>
                      <div>
                        <strong>Заказ {order.number}</strong>
                        <small>
                          {new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(order.createdAt)} ·{" "}
                          {order.lines.reduce((sum, line) => sum + line.qty, 0)} поз.
                        </small>
                      </div>
                      <span>{formatKits(order.total)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </aside>
        </div>
      </div>

      {lines.length > 0 ? (
        <div className="mobile-cart" role="region" aria-label="Кратко о заказе">
          <span>
            🧺 {itemCount} поз. · <strong>{formatKits(total)}</strong>
          </span>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => trayRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            К заказу
          </button>
        </div>
      ) : null}

      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        label={receipt ? `Чек на заказ ${receipt.number}` : "Чек из буфета"}
        className="receipt-modal"
      >
        {receipt ? (
          <div className="receipt">
            <div className="receipt-top">
              <span>Госбуфет «Сикс-Севевен» 24/7</span>
              <h2>Чек {receipt.number}</h2>
              <p>Дипсикостан, Китоград, площадь 6–7, вход со стороны 24/7</p>
            </div>
            <div className="receipt-lines">
              {receipt.lines.map((line) => (
                <div key={line.id}>
                  <span>
                    {line.name} <small>× {line.qty}</small>
                  </span>
                  <strong>{line.price * line.qty}</strong>
                </div>
              ))}
            </div>
            <div className="receipt-total">
              <span>Итого</span>
              <strong>{formatKits(receipt.total)}</strong>
            </div>
            <p className="receipt-paid">Оплачено китами. Курс 1:1. Рассолом не принимаем — он и так на учёте.</p>
            <div className="receipt-meta">
              <span>Кассир: тётя Валя</span>
              <span>
                {new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(receipt.createdAt)}
              </span>
            </div>
            <div className="receipt-stamp">
              <Stamp tone="dill" rotate={-8}>
                Оплачено
              </Stamp>
            </div>
            <div className="receipt-queue">
              <span>Выдача</span>
              <strong>Окно №3</strong>
              <p>
                Очередь: 6 человек, 7 пчёл и тётя Валя вне очереди. Ожидаемое время: 6–7 минут или один тихий час.
              </p>
            </div>
            <p className="receipt-thanks">
              Спасибо, что выбрали госбуфет. Вилку верните — она казённая, и мы не знаем, зачем вы её взяли. И вообще, мы вас любим.
            </p>
            <div className="receipt-tear" aria-hidden="true" />
            <button
              type="button"
              className="btn btn--primary btn--lg receipt-btn"
              onClick={() => {
                setReceipt(null);
                pushToast("Заказ выдан. Приятного аппетита. Вилку не забудьте вернуть — она казённая.", "🍽️");
              }}
            >
              Забрать заказ
            </button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
