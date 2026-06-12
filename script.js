/**
 * Sprint 1 Extra Challenges - Grid Manager Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Element Selectors
    const gridContainer = document.getElementById('grid-container');
    const colCountInput = document.getElementById('column-count-input');
    const btnAddCol = document.getElementById('btn-add-col');
    const btnRemoveCol = document.getElementById('btn-remove-col');

    // State Variables
    let currentColumns = parseInt(colCountInput.value) || 3;
    let draggedElement = null; // Stores the column currently being dragged

    // Initial Setup
    updateGridColumns();
    initializeExistingColumns();

    /* ==========================================================================
       1. GRID COLUMN COUNT CONTROLS
       ========================================================================== */

    // Update the CSS Grid Track layout
    function updateGridColumns() {
        gridContainer.style.gridTemplateColumns = `repeat(${currentColumns}, 1fr)`;
        colCountInput.value = currentColumns;
    }

    // Event listener for direct manual input in the text box
    colCountInput.addEventListener('input', (e) => {
        let val = parseInt(e.target.value);
        if (val && val >= 1 && val <= 12) {
            currentColumns = val;
            adjustColumnDOMCount();
            updateGridColumns();
        }
    });

    // Plus (+) Button Click
    btnAddCol.addEventListener('click', () => {
        if (currentColumns < 12) {
            currentColumns++;
            createNewColumnDOM();
            updateGridColumns();
        }
    });

    // Minus (-) Button Click
    btnRemoveCol.addEventListener('click', () => {
        if (currentColumns > 1) {
            currentColumns--;
            removeLastColumnDOM();
            updateGridColumns();
        }
    });


    /* ==========================================================================
       2. COLUMN MANAGEMENT (DOM Manipulation)
       ========================================================================== */

    // Syncs the number of column divs with the currentColumns counter
    function adjustColumnDOMCount() {
        const columns = gridContainer.querySelectorAll('.grid-column');
        if (columns.length < currentColumns) {
            while (gridContainer.querySelectorAll('.grid-column').length < currentColumns) {
                createNewColumnDOM();
            }
        } else if (columns.length > currentColumns) {
            while (gridContainer.querySelectorAll('.grid-column').length > currentColumns) {
                removeLastColumnDOM();
            }
        }
    }

    // Creates a completely functional new column with all hooks
    function createNewColumnDOM() {
        const allCols = gridContainer.querySelectorAll('.grid-column');
        const nextIndex = allCols.length;
        
        const colDiv = document.createElement('div');
        colDiv.classList.add('grid-column');
        colDiv.setAttribute('data-index', nextIndex);
        colDiv.setAttribute('draggable', 'true');

        colDiv.innerHTML = `
            <div class="column-header">
                <h3 class="column-title">Column ${nextIndex + 1}</h3>
                <button class="btn-edit">Edit</button>
            </div>
            <div class="edit-panel hidden">
                <div class="input-field">
                    <label>Title:</label>
                    <input type="text" class="edit-title-input" value="Column ${nextIndex + 1}">
                </div>
                <div class="input-field">
                    <label>Order Index:</label>
                    <input type="number" class="edit-order-input" min="0" value="${nextIndex}">
                </div>
                <div class="input-field">
                    <label>Background Color:</label>
                    <input type="text" class="edit-color-input" placeholder="#ffffff or blue">
                    <div class="color-swatches">
                        <span class="swatch" style="background-color: #ff5733;" data-color="#ff5733"></span>
                        <span class="swatch" style="background-color: #33ff57;" data-color="#33ff57"></span>
                        <span class="swatch" style="background-color: #3357ff;" data-color="#3357ff"></span>
                    </div>
                </div>
            </div>
            <div class="column-content">
                <p>Column content goes here...</p>
            </div>
        `;

        gridContainer.appendChild(colDiv);
        attachColumnEventListeners(colDiv);
        updateOrderIndexes();
    }

    function removeLastColumnDOM() {
        const columns = gridContainer.querySelectorAll('.grid-column');
        if (columns.length > 0) {
            columns[columns.length - 1].remove();
            updateOrderIndexes();
        }
    }

    // Re-calculates and displays indices inside the order text boxes
    function updateOrderIndexes() {
        const columns = gridContainer.querySelectorAll('.grid-column');
        columns.forEach((col, idx) => {
            col.setAttribute('data-index', idx);
            const indexInput = col.querySelector('.edit-order-input');
            if (indexInput) indexInput.value = idx;
        });
    }


    /* ==========================================================================
       3. EDITING, STYLING, AND TEXT BOX ORDERING EVENT HOOKS
       ========================================================================== */

    function initializeExistingColumns() {
        const columns = gridContainer.querySelectorAll('.grid-column');
        columns.forEach(col => attachColumnEventListeners(col));
    }

    function attachColumnEventListeners(col) {
        const btnEdit = col.querySelector('.btn-edit');
        const editPanel = col.querySelector('.edit-panel');
        const titleInput = col.querySelector('.edit-title-input');
        const titleHeader = col.querySelector('.column-title');
        const colorInput = col.querySelector('.edit-color-input');
        const orderInput = col.querySelector('.edit-order-input');
        const swatches = col.querySelectorAll('.swatch');

        // Toggle Edit UI Panel
        btnEdit.addEventListener('click', () => {
            editPanel.classList.toggle('hidden');
        });

        // Real-time Title Update
        titleInput.addEventListener('input', (e) => {
            titleHeader.textContent = e.target.value;
        });

        // Direct Background Color CSS Manipulation via Text Field
        colorInput.addEventListener('input', (e) => {
            col.style.backgroundColor = e.target.value;
        });

        // Background Color Customization via Swatches
        swatches.forEach(swatch => {
            swatch.addEventListener('click', () => {
                const selectedColor = swatch.getAttribute('data-color');
                col.style.backgroundColor = selectedColor;
                colorInput.value = selectedColor; // sync input field text
            });
        });

        // Reordering by changing target index value in the text box
        orderInput.addEventListener('change', (e) => {
            let targetIdx = parseInt(e.target.value);
            const allCols = Array.from(gridContainer.querySelectorAll('.grid-column'));
            
            if (targetIdx >= 0 && targetIdx < allCols.length) {
                const currentIdx = allCols.indexOf(col);
                if (currentIdx !== targetIdx) {
                    // Extract element and splice it back into the new array position
                    allCols.splice(currentIdx, 1);
                    allCols.splice(targetIdx, 0, col);
                    
                    // Clear DOM and append in the explicit text box order
                    gridContainer.innerHTML = '';
                    allCols.forEach(c => gridContainer.appendChild(c));
                    
                    // Reinitialize everything to restore functionality
                    initializeExistingColumns();
                    updateOrderIndexes();
                }
            } else {
                // Reset index box value if boundary is out of bounds
                updateOrderIndexes();
            }
        });

        /* ==========================================================================
           4. DRAG AND DROP FUNCTIONALITY
           ========================================================================== */
        col.addEventListener('dragstart', (e) => {
            draggedElement = col;
            e.dataTransfer.effectAllowed = 'move';
            // Slow delay down slightly to hide default ghost styling cleanly
            setTimeout(() => col.style.opacity = '0.4', 0);
        });

        col.addEventListener('dragend', () => {
            draggedElement.style.opacity = '1';
            draggedElement = null;
            
            // Cleanup any stubborn visual layout states
            const allCols = gridContainer.querySelectorAll('.grid-column');
            allCols.forEach(c => c.classList.remove('drag-over'));
        });

        col.addEventListener('dragover', (e) => {
            e.preventDefault(); // Required to allow a dropping mechanism
            col.classList.add('drag-over');
        });

        col.addEventListener('dragleave', () => {
            col.classList.remove('drag-over');
        });

        col.addEventListener('drop', (e) => {
            e.preventDefault();
            col.classList.remove('drag-over');

            if (draggedElement && draggedElement !== col) {
                const allCols = Array.from(gridContainer.querySelectorAll('.grid-column'));
                const draggedIdx = allCols.indexOf(draggedElement);
                const targetIdx = allCols.indexOf(col);

                // Determine whether to insert before or after depending on position shift direction
                if (draggedIdx < targetIdx) {
                    col.parentNode.insertBefore(draggedElement, col.nextSibling);
                } else {
                    col.parentNode.insertBefore(draggedElement, col);
                }
                
                updateOrderIndexes();
            }
        });
    }
});