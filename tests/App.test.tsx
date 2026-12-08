import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import type { Todo } from '../src/types/todo';

const TASKS_KEY = 'my-tasks';
const THEME_KEY = 'my-tasks-theme';

const initialTasks: Todo[] = [
    { id: '1', title: 'Яблоко', completed: false, createdAt: 100 },
    { id: '2', title: 'Банан', completed: true, createdAt: 300 },
    { id: '3', title: 'Абрикос', completed: false, createdAt: 200 },
];

function seedTasks(tasks: Todo[] = initialTasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function input() {
    return screen.getByRole('textbox', { name: 'Название задачи' });
}

function addButton() {
    return screen.getByRole('button', { name: /добавить/i });
}

function progress() {
    return screen.getByRole('progressbar', { name: 'Прогресс выполнения задач' });
}

function filterButton(name: string) {
    return within(screen.getByRole('group', { name: 'Фильтрация задач' }))
        .getByRole('button', { name: new RegExp(`^${name}`, 'i') });
}

function visibleTaskNames() {
    return within(screen.getByRole('list')).getAllByRole('listitem')
        .map((item) => item.querySelector('.todo-title')?.textContent?.trim());
}

function readTasks(): Todo[] {
    return JSON.parse(localStorage.getItem(TASKS_KEY) ?? '[]');
}

describe('Основной функционал', () => {
    it('отображает пустой список и нулевой прогресс', () => {
        render(<App />);
        expect(screen.getByRole('heading', { name: 'Мои задачи' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Пока нет задач' })).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(progress()).toHaveAttribute('aria-valuenow', '0');
        expect(addButton()).toBeDisabled();
    });

    it('добавляет задачу кнопкой, обрезает пробелы и очищает поле', async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(input(), '  Купить книгу  ');
        await user.click(addButton());
        expect(screen.getByRole('checkbox', { name: 'Купить книгу' })).not.toBeChecked();
        expect(input()).toHaveValue('');
        expect(addButton()).toBeDisabled();
        expect(readTasks()).toEqual([expect.objectContaining({
            id: expect.any(String), title: 'Купить книгу', completed: false,
            createdAt: expect.any(Number),
        })]);
    });

    it('добавляет задачи по Enter и создаёт разные идентификаторы', async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(input(), 'Первая{Enter}');
        await user.type(input(), 'Вторая{Enter}');
        expect(screen.getAllByRole('checkbox')).toHaveLength(2);
        expect(new Set(readTasks().map((todo) => todo.id)).size).toBe(2);
    });

    it('не добавляет задачу из пробелов', async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(input(), '   ');
        expect(addButton()).toBeDisabled();
        await user.keyboard('{Enter}');
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(readTasks()).toEqual([]);
    });

    it('ограничивает длину названия 150 символами', async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(input(), 'а'.repeat(155));
        expect(input()).toHaveValue('а'.repeat(150));
        await user.click(addButton());
        expect(readTasks()[0].title).toHaveLength(150);
    });

    it('переключает выполнение в обе стороны и обновляет прогресс', async () => {
        const user = userEvent.setup();
        seedTasks([{ ...initialTasks[0] }]);
        render(<App />);
        const checkbox = screen.getByRole('checkbox', { name: 'Яблоко' });
        await user.click(checkbox);
        expect(checkbox).toBeChecked();
        expect(progress()).toHaveAttribute('aria-valuenow', '100');
        expect(readTasks()[0].completed).toBe(true);
        await user.click(checkbox);
        expect(checkbox).not.toBeChecked();
        expect(progress()).toHaveAttribute('aria-valuenow', '0');
        expect(readTasks()[0].completed).toBe(false);
    });

    it('удаляет только выбранную задачу и показывает пустой список после удаления всех', async () => {
        const user = userEvent.setup();
        seedTasks(initialTasks.slice(0, 2));
        render(<App />);
        await user.click(screen.getByRole('button', { name: 'Удалить задачу: Яблоко' }));
        expect(screen.queryByRole('checkbox', { name: 'Яблоко' })).not.toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'Банан' })).toBeInTheDocument();
        expect(readTasks().map((todo) => todo.id)).toEqual(['2']);
        await user.click(screen.getByRole('button', { name: 'Удалить задачу: Банан' }));
        expect(screen.getByRole('heading', { name: 'Пока нет задач' })).toBeInTheDocument();
        expect(readTasks()).toEqual([]);
    });
});

describe('Фильтрация, сортировка и статистика', () => {
    it('фильтрует задачи и сохраняет общий прогресс', async () => {
        const user = userEvent.setup();
        seedTasks();
        render(<App />);
        expect(filterButton('Все')).toHaveAttribute('aria-pressed', 'true');
        expect(filterButton('Все')).toHaveTextContent('3');
        expect(filterButton('Активные')).toHaveTextContent('2');
        expect(filterButton('Выполненные')).toHaveTextContent('1');
        await user.click(filterButton('Активные'));
        expect(visibleTaskNames()).toEqual(['Абрикос', 'Яблоко']);
        expect(filterButton('Активные')).toHaveAttribute('aria-pressed', 'true');
        expect(progress()).toHaveAttribute('aria-valuenow', '33');
        await user.click(filterButton('Выполненные'));
        expect(visibleTaskNames()).toEqual(['Банан']);
        await user.click(filterButton('Все'));
        expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    });

    it('убирает завершённую задачу из активных и обновляет счётчики', async () => {
        const user = userEvent.setup();
        seedTasks();
        render(<App />);
        await user.click(filterButton('Активные'));
        await user.click(screen.getByRole('checkbox', { name: 'Яблоко' }));
        expect(visibleTaskNames()).toEqual(['Абрикос']);
        expect(filterButton('Активные')).toHaveTextContent('1');
        expect(filterButton('Выполненные')).toHaveTextContent('2');
        expect(progress()).toHaveAttribute('aria-valuenow', '67');
    });

    it('показывает отдельные сообщения для пустых категорий', async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(filterButton('Активные'));
        expect(screen.getByRole('heading', { name: 'Нет активных задач' })).toBeInTheDocument();
        await user.click(filterButton('Выполненные'));
        expect(screen.getByRole('heading', { name: 'Нет выполненных задач' })).toBeInTheDocument();
    });

    it('при добавлении задачи возвращается к фильтру «Все»', async () => {
        const user = userEvent.setup();
        seedTasks();
        render(<App />);
        await user.click(filterButton('Выполненные'));
        await user.type(input(), 'Новая задача{Enter}');
        expect(filterButton('Все')).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('checkbox', { name: 'Новая задача' })).toBeInTheDocument();
    });

    it('сортирует по дате и алфавиту без изменения массива в хранилище', async () => {
        const user = userEvent.setup();
        seedTasks();
        render(<App />);
        const select = screen.getByRole('combobox', { name: 'Сортировка задач' });
        expect(select).toHaveValue('newest');
        expect(visibleTaskNames()).toEqual(['Банан', 'Абрикос', 'Яблоко']);
        await user.selectOptions(select, 'oldest');
        expect(visibleTaskNames()).toEqual(['Яблоко', 'Абрикос', 'Банан']);
        await user.selectOptions(select, 'alphabet');
        expect(visibleTaskNames()).toEqual(['Абрикос', 'Банан', 'Яблоко']);
        expect(readTasks()).toEqual(initialTasks);
    });
});

describe('Сохранение и восстановление', () => {
    it('восстанавливает добавление, выполнение и удаление после повторного монтирования', async () => {
        const user = userEvent.setup();
        seedTasks();
        const first = render(<App />);
        await user.type(input(), 'Сохранённая задача{Enter}');
        await user.click(screen.getByRole('checkbox', { name: 'Сохранённая задача' }));
        await user.click(screen.getByRole('button', { name: 'Удалить задачу: Яблоко' }));
        first.unmount();
        render(<App />);
        expect(screen.getByRole('checkbox', { name: 'Сохранённая задача' })).toBeChecked();
        expect(screen.queryByRole('checkbox', { name: 'Яблоко' })).not.toBeInTheDocument();
        expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    });

    it.each([
            '{broken',
            'null',
            '{}',
            '[{}]',
            '[{"id":"1","title":"Задача","completed":"false","createdAt":1}]',
        ])('безопасно обрабатывает повреждённые задачи: %s', (value) => {
            localStorage.setItem(TASKS_KEY, value);
            render(<App />);

            expect(
                screen.getByRole('heading', { name: 'Пока нет задач' })
            ).toBeInTheDocument();

            expect(readTasks()).toEqual([]);
        });
});

describe('Тема оформления', () => {
    it('учитывает системную тёмную тему при первом посещении', () => {
        vi.mocked(window.matchMedia).mockImplementation((query) => ({
            matches: query === '(prefers-color-scheme: dark)',
            media: query,
            onchange: null,
            addListener: vi.fn(), removeListener: vi.fn(),
            addEventListener: vi.fn(), removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(() => true),
        }));
        render(<App />);
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
        expect(screen.getByRole('button', { name: 'Включить светлую тему' })).toBeInTheDocument();
    });

    it('переключает тему, сохраняет выбор и не удаляет задачи', async () => {
        const user = userEvent.setup();
        seedTasks();
        const first = render(<App />);
        expect(document.documentElement).toHaveAttribute('data-theme', 'light');
        await user.click(screen.getByRole('button', { name: 'Включить тёмную тему' }));
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
        expect(localStorage.getItem(THEME_KEY)).toBe(JSON.stringify('dark'));
        expect(readTasks()).toEqual(initialTasks);
        first.unmount();
        render(<App />);
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
        await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }));
        expect(document.documentElement).toHaveAttribute('data-theme', 'light');
        expect(localStorage.getItem(THEME_KEY)).toBe(JSON.stringify('light'));
    });

    it.each(['null', '"incorrect"', '{broken'])('восстанавливает системную тему при некорректном значении %s', (value) => {
        localStorage.setItem(THEME_KEY, value);
        render(<App />);
        expect(document.documentElement).toHaveAttribute('data-theme', 'light');
        expect(localStorage.getItem(THEME_KEY)).toBe(JSON.stringify('light'));
    });
});
