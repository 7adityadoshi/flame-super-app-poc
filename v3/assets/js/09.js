
/* HOME PREFS: authored by ChatGPT. Glue only: wired into renderStudentHome and the action dispatcher. */
(function () {
    try {
        var STORAGE_KEY = 'campusone_home_prefs';
        var STYLE_ID = 'home-prefs-styles';

        var memoryPrefs = {
            order: [],
            hidden: []
        };

        var lastSections = [];
        var editing = false;
        var prefs = loadPrefs();

        function escapeHtml(value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function loadPrefs() {
            try {
                var stored = window.localStorage.getItem(STORAGE_KEY);

                if (stored) {
                    var parsed = JSON.parse(stored);

                    if (parsed && typeof parsed === 'object') {
                        return {
                            order: Array.isArray(parsed.order) ? parsed.order.slice() : [],
                            hidden: Array.isArray(parsed.hidden) ? parsed.hidden.slice() : []
                        };
                    }
                }
            } catch (e) {
                // Use the in-memory fallback.
            }

            return {
                order: memoryPrefs.order.slice(),
                hidden: memoryPrefs.hidden.slice()
            };
        }

        function savePrefs() {
            memoryPrefs = {
                order: prefs.order.slice(),
                hidden: prefs.hidden.slice()
            };

            try {
                window.localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(prefs)
                );
            } catch (e) {
                // In-memory preferences remain available.
            }
        }

        function contains(array, value) {
            return array.indexOf(value) !== -1;
        }

        function uniqueIds(array) {
            var result = [];
            var seen = {};

            array.forEach(function (id) {
                var key = '$' + String(id);

                if (!seen[key]) {
                    seen[key] = true;
                    result.push(String(id));
                }
            });

            return result;
        }

        function normaliseSections(sections) {
            var result = [];
            var seen = {};

            (Array.isArray(sections) ? sections : []).forEach(function (section) {
                if (!section || typeof section.id !== 'string') {
                    return;
                }

                if (seen['$' + section.id]) {
                    return;
                }

                seen['$' + section.id] = true;

                result.push({
                    id: section.id,
                    title: String(section.title == null ? '' : section.title),
                    html: String(section.html == null ? '' : section.html)
                });
            });

            return result;
        }

        function getOrderedSections(sections) {
            var defaults = sections.slice();
            var byId = {};
            var result = [];
            var used = {};

            defaults.forEach(function (section) {
                byId['$' + section.id] = section;
            });

            prefs.order = uniqueIds(prefs.order);

            prefs.order.forEach(function (id) {
                var key = '$' + id;

                if (byId[key] && !used[key]) {
                    result.push(byId[key]);
                    used[key] = true;
                }
            });

            defaults.forEach(function (section) {
                var key = '$' + section.id;

                if (!used[key]) {
                    result.push(section);
                    used[key] = true;
                }
            });

            return result;
        }

        function ensureStyles() {
            if (document.getElementById(STYLE_ID)) {
                return;
            }

            var style = document.createElement('style');
            style.id = STYLE_ID;

            style.type = 'text/css';
            style.appendChild(document.createTextNode(
                '.hp-bar,' +
                '.hp-add-row,' +
                '.hp-controls {' +
                    'display:flex;' +
                    'flex-wrap:wrap;' +
                    'align-items:center;' +
                    'gap:8px;' +
                    'width:100%;' +
                    'max-width:100%;' +
                    'box-sizing:border-box;' +
                '}' +

                '.hp-bar {' +
                    'padding:8px 0 12px;' +
                '}' +

                '.hp-add-row {' +
                    'padding:8px 0 12px;' +
                '}' +

                '.hp-btn {' +
                    'box-sizing:border-box;' +
                    'min-height:44px;' +
                    'min-width:44px;' +
                    'max-width:100%;' +
                    'padding:10px 14px;' +
                    'border:1px solid #E6DFD0;' +
                    'border-radius:12px;' +
                    'background:#FFFDF8;' +
                    'color:#1F1A14;' +
                    'font-family:inherit;' +
                    'font-size:14px;' +
                    'font-weight:500;' +
                    'line-height:1.3;' +
                    'text-align:center;' +
                    'white-space:normal;' +
                    'overflow-wrap:anywhere;' +
                    'cursor:pointer;' +
                    'box-sizing:border-box;' +
                '}' +

                '.hp-btn-primary {' +
                    'background:#165C4A;' +
                    'border-color:#165C4A;' +
                    'color:#FFFFFF;' +
                '}' +

                '.hp-btn[aria-disabled="true"] {' +
                    'opacity:0.35;' +
                    'cursor:not-allowed;' +
                    'pointer-events:none;' +
                '}' +

                '.hp-sec {' +
                    'box-sizing:border-box;' +
                    'width:100%;' +
                    'max-width:100%;' +
                    'min-width:0;' +
                    'margin:0 0 12px;' +
                    'overflow-wrap:anywhere;' +
                '}' +

                '.hp-sec-content {' +
                    'pointer-events:none;' +
                    'opacity:0.65;' +
                    'width:100%;' +
                    'max-width:100%;' +
                    'box-sizing:border-box;' +
                '}' +

                '.hp-controls {' +
                    'padding:8px 0 4px;' +
                '}' +

                '.hp-add-title {' +
                    'width:100%;' +
                    'color:#1F1A14;' +
                    'font-size:14px;' +
                    'font-weight:600;' +
                    'box-sizing:border-box;' +
                '}' +

                '.hp-add-row:empty {' +
                    'display:none;' +
                '}' +

                '.hp-sec img,' +
                '.hp-sec video,' +
                '.hp-sec iframe,' +
                '.hp-sec table {' +
                    'max-width:100%;' +
                '}' +

                '.hp-sec * {' +
                    'box-sizing:border-box;' +
                '}' +

                '@media (max-width:360px) {' +
                    '.hp-btn {' +
                        'flex-shrink:1;' +
                        'padding:10px 12px;' +
                    '}' +
                '}'
            ));

            (document.head || document.documentElement).appendChild(style);
        }

        function makeButton(label, action, id, primary, disabled) {
            var html = '<button type="button" class="hp-btn' +
                (primary ? ' hp-btn-primary' : '') + '"' +
                ' data-action="' + escapeHtml(action) + '"';

            if (id !== undefined && id !== null) {
                html += ' data-id="' + escapeHtml(id) + '"';
            }

            if (disabled) {
                html += ' aria-disabled="true" tabindex="-1"';
            }

            html += '>' + escapeHtml(label) + '</button>';

            return html;
        }

        function arrange(sections) {
            try {
                ensureStyles();

                lastSections = normaliseSections(sections);

                var ordered = getOrderedSections(lastSections);
                var visible = [];
                var hidden = [];

                ordered.forEach(function (section) {
                    if (contains(prefs.hidden, section.id)) {
                        hidden.push(section);
                    } else {
                        visible.push(section);
                    }
                });

                var html = '<div class="hp-bar">';

                html += makeButton(
                    editing ? 'Done' : 'Customise',
                    'hp-edit',
                    null,
                    true,
                    false
                );

                if (editing) {
                    html += makeButton(
                        'Reset layout',
                        'hp-reset',
                        null,
                        false,
                        false
                    );
                }

                html += '</div>';

                if (editing && hidden.length) {
                    html += '<div class="hp-add-row">';
                    html += '<div class="hp-add-title">Add back</div>';

                    hidden.forEach(function (section) {
                        html += makeButton(
                            section.title,
                            'hp-show',
                            section.id,
                            false,
                            false
                        );
                    });

                    html += '</div>';
                }

                visible.forEach(function (section, index) {
                    if (!editing) {
                        html += section.html;
                        return;
                    }

                    html += '<div class="hp-sec hp-editing" data-section-id="' +
                        escapeHtml(section.id) + '">';

                    html += '<div class="hp-sec-content">';
                    html += section.html;
                    html += '</div>';

                    html += '<div class="hp-controls">';

                    html += makeButton(
                        'Move up',
                        'hp-up',
                        section.id,
                        false,
                        index === 0
                    );

                    html += makeButton(
                        'Move down',
                        'hp-down',
                        section.id,
                        false,
                        index === visible.length - 1
                    );

                    html += makeButton(
                        'Hide',
                        'hp-hide',
                        section.id,
                        false,
                        false
                    );

                    html += '</div>';
                    html += '</div>';
                });

                return html;
            } catch (e) {
                return (Array.isArray(sections) ? sections : []).map(function (section) {
                    return section && typeof section.html === 'string'
                        ? section.html
                        : '';
                }).join('');
            }
        }

        function materialiseOrder() {
            var currentIds = lastSections.map(function (section) {
                return section.id;
            });

            var ordered = getOrderedSections(lastSections);

            prefs.order = ordered.map(function (section) {
                return section.id;
            });

            currentIds.forEach(function (id) {
                if (!contains(prefs.order, id)) {
                    prefs.order.push(id);
                }
            });
        }

        function getVisibleOrder() {
            var ordered = getOrderedSections(lastSections);

            return ordered.filter(function (section) {
                return !contains(prefs.hidden, section.id);
            });
        }

        function moveSection(id, direction) {
            materialiseOrder();

            var visible = getVisibleOrder();
            var index = -1;

            for (var i = 0; i < visible.length; i++) {
                if (visible[i].id === id) {
                    index = i;
                    break;
                }
            }

            if (index === -1) {
                return false;
            }

            var target = index + direction;

            if (target < 0 || target >= visible.length) {
                return false;
            }

            var firstId = visible[index].id;
            var secondId = visible[target].id;

            var firstOrderIndex = prefs.order.indexOf(firstId);
            var secondOrderIndex = prefs.order.indexOf(secondId);

            if (firstOrderIndex === -1 || secondOrderIndex === -1) {
                return false;
            }

            var temp = prefs.order[firstOrderIndex];
            prefs.order[firstOrderIndex] = prefs.order[secondOrderIndex];
            prefs.order[secondOrderIndex] = temp;

            return true;
        }

        function resetLayout() {
            prefs.order = lastSections.map(function (section) {
                return section.id;
            });

            prefs.hidden = [];
            editing = false;
        }

        function handleAction(act, btn) {
            try {
                var id = btn && typeof btn.getAttribute === 'function'
                    ? btn.getAttribute('data-id')
                    : null;

                var changed = false;

                switch (act) {
                    case 'hp-edit':
                        editing = !editing;
                        changed = true;
                        break;

                    case 'hp-reset':
                        resetLayout();
                        changed = true;
                        break;

                    case 'hp-up':
                        if (id === null) {
                            return false;
                        }
                        changed = moveSection(id, -1);
                        break;

                    case 'hp-down':
                        if (id === null) {
                            return false;
                        }
                        changed = moveSection(id, 1);
                        break;

                    case 'hp-hide':
                        if (id === null || contains(prefs.hidden, id)) {
                            return false;
                        }

                        materialiseOrder();
                        prefs.hidden.push(id);
                        changed = true;
                        break;

                    case 'hp-show':
                        if (id === null || !contains(prefs.hidden, id)) {
                            return false;
                        }

                        prefs.hidden = prefs.hidden.filter(function (hiddenId) {
                            return hiddenId !== id;
                        });

                        changed = true;
                        break;

                    default:
                        return false;
                }

                if (!changed) {
                    return false;
                }

                savePrefs();

                if (typeof window.scheduleRender === 'function') {
                    window.scheduleRender();
                }

                return true;
            } catch (e) {
                return false;
            }
        }

        window.HomePrefs = {
            arrange: arrange,
            handleAction: handleAction
        };

    } catch (e) {
        // Never allow preference initialisation to break the app.
    }
})();

