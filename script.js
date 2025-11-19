    // Global variables
    let quizzes = JSON.parse(localStorage.getItem('quizzes')) || [];
    let studentResults = JSON.parse(localStorage.getItem('studentResults')) || [];
    let currentQuiz = null;
    let currentQuestionIndex = 0;
    let studentAnswers = [];
    let currentStudentInfo = {};
    
    // Admin credentials
    const adminCredentials = [
        { name: "Muhammad Aslam", passkey: "AdminNTS240" },
        { name: "Areeba", passkey: "AdminNTS240" }
    ];
    
    // DOM Elements
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const adminLoginTab = document.getElementById('admin-login');
    const adminPanelTab = document.getElementById('admin-panel');
    const studentPanelTab = document.getElementById('student-panel');
    const questionsContainer = document.getElementById('questions-container');
    const addQuestionBtn = document.getElementById('add-question');
    const quizForm = document.getElementById('quiz-form');
    const quizzesList = document.getElementById('quizzes-list');
    const resultsList = document.getElementById('results-list');
    const studentLogin = document.getElementById('student-login');
    const startQuizBtn = document.getElementById('start-quiz');
    const quizInterface = document.getElementById('quiz-interface');
    const questionsDisplay = document.getElementById('questions-display');
    const prevQuestionBtn = document.getElementById('prev-question');
    const nextQuestionBtn = document.getElementById('next-question');
    const submitQuizBtn = document.getElementById('submit-quiz');
    const resultsDisplay = document.getElementById('results-display');
    const quizTitleDisplay = document.getElementById('quiz-title-display');
    const quizDescriptionDisplay = document.getElementById('quiz-description-display');
    const adminNameInput = document.getElementById('admin-name');
    const adminPasskeyInput = document.getElementById('admin-passkey');
    const loginAdminBtn = document.getElementById('login-admin');
    const loginError = document.getElementById('login-error');
    
    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Update active nav button
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show corresponding tab content
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            
            // If admin panel is selected but not authenticated, show login
            if (tabId === 'admin-panel' && !isAdminAuthenticated()) {
                adminPanelTab.classList.remove('active');
                adminLoginTab.classList.add('active');
                navBtns.forEach(b => {
                    if (b.getAttribute('data-tab') === 'admin-panel') {
                        b.classList.remove('active');
                    }
                    if (b.getAttribute('data-tab') === 'admin-login') {
                        b.classList.add('active');
                    }
                });
            }
        });
    });
    
    // Admin Authentication
    function isAdminAuthenticated() {
        return localStorage.getItem('adminAuthenticated') === 'true';
    }
    
    function setAdminAuthenticated(value) {
        localStorage.setItem('adminAuthenticated', value.toString());
    }
    
    loginAdminBtn.addEventListener('click', () => {
        const name = adminNameInput.value.trim();
        const passkey = adminPasskeyInput.value;
        
        const isValid = adminCredentials.some(cred => 
            cred.name === name && cred.passkey === passkey
        );
        
        if (isValid) {
            setAdminAuthenticated(true);
            adminLoginTab.classList.remove('active');
            adminPanelTab.classList.add('active');
            navBtns.forEach(b => {
                if (b.getAttribute('data-tab') === 'admin-login') {
                    b.classList.remove('active');
                }
                if (b.getAttribute('data-tab') === 'admin-panel') {
                    b.classList.add('active');
                }
            });
            displayQuizzes();
            displayResults();
            loginError.style.display = 'none';
        } else {
            loginError.style.display = 'block';
        }
    });
    
    // Admin Panel Functionality
    
    // Add question form
    addQuestionBtn.addEventListener('click', () => {
        const questionIndex = questionsContainer.children.length;
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-form card';
        questionDiv.innerHTML = `
            <h3>Question ${questionIndex + 1}</h3>
            <input type="text" placeholder="Question Text" class="question-text" required>
            <div class="options-container">
                <div class="option-input">
                    <input type="text" placeholder="Option 1" class="option" required>
                    <input type="radio" name="correct-${questionIndex}" value="0" required> Correct
                </div>
                <div class="option-input">
                    <input type="text" placeholder="Option 2" class="option" required>
                    <input type="radio" name="correct-${questionIndex}" value="1" required> Correct
                </div>
            </div>
            <button type="button" class="add-option">Add Option</button>
            <button type="button" class="remove-question">Remove Question</button>
        `;
        questionsContainer.appendChild(questionDiv);
        
        // Add option functionality
        questionDiv.querySelector('.add-option').addEventListener('click', () => {
            const optionsContainer = questionDiv.querySelector('.options-container');
            const optionCount = optionsContainer.children.length;
            const optionDiv = document.createElement('div');
            optionDiv.className = 'option-input';
            optionDiv.innerHTML = `
                <input type="text" placeholder="Option ${optionCount + 1}" class="option" required>
                <input type="radio" name="correct-${questionIndex}" value="${optionCount}" required> Correct
            `;
            optionsContainer.appendChild(optionDiv);
        });
        
        // Remove question functionality
        questionDiv.querySelector('.remove-question').addEventListener('click', () => {
            questionDiv.remove();
            // Update question numbers
            updateQuestionNumbers();
        });
    });
    
    function updateQuestionNumbers() {
        const questions = questionsContainer.querySelectorAll('.question-form');
        questions.forEach((question, index) => {
            question.querySelector('h3').textContent = `Question ${index + 1}`;
        });
    }
    
    // Create quiz
    quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('quiz-title').value;
        const description = document.getElementById('quiz-description').value;
        const questions = [];
        
        // Collect questions and options
        const questionForms = questionsContainer.querySelectorAll('.question-form');
        questionForms.forEach(questionForm => {
            const questionText = questionForm.querySelector('.question-text').value;
            const options = [];
            let correctAnswer = -1;
            
            const optionInputs = questionForm.querySelectorAll('.option-input');
            optionInputs.forEach((optionInput, index) => {
                const optionText = optionInput.querySelector('.option').value;
                options.push(optionText);
                
                // Check if this option is marked as correct
                const radioBtn = optionInput.querySelector('input[type="radio"]');
                if (radioBtn.checked) {
                    correctAnswer = index;
                }
            });
            
            if (correctAnswer === -1) {
                alert('Please mark the correct answer for each question');
                return;
            }
            
            questions.push({
                text: questionText,
                options: options,
                correctAnswer: correctAnswer
            });
        });
        
        if (questions.length === 0) {
            alert('Please add at least one question');
            return;
        }
        
        // Generate unique passkey
        const passkey = generatePasskey();
        
        // Create quiz object
        const quiz = {
            id: Date.now().toString(),
            title: title,
            description: description,
            passkey: passkey,
            questions: questions,
            createdAt: new Date().toISOString()
        };
        
        // Save to localStorage
        quizzes.push(quiz);
        localStorage.setItem('quizzes', JSON.stringify(quizzes));
        
        // Reset form
        quizForm.reset();
        questionsContainer.innerHTML = '';
        
        // Update quizzes list
        displayQuizzes();
        
        alert(`Quiz created successfully! Passkey: ${passkey}`);
    });
    
    function generatePasskey() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }
    
    // Display quizzes
    function displayQuizzes() {
        quizzesList.innerHTML = '';
        
        if (quizzes.length === 0) {
            quizzesList.innerHTML = '<p>No quizzes created yet.</p>';
            return;
        }
        
        quizzes.forEach(quiz => {
            const quizItem = document.createElement('div');
            quizItem.className = 'quiz-item';
            quizItem.innerHTML = `
                <div>
                    <h3>${quiz.title}</h3>
                    <p>Passkey: ${quiz.passkey}</p>
                    <p>Questions: ${quiz.questions.length}</p>
                    <p>Created: ${new Date(quiz.createdAt).toLocaleDateString()}</p>
                </div>
                <div class="quiz-actions">
                    <button class="view-results" data-id="${quiz.id}">View Results</button>
                    <button class="delete-quiz secondary" data-id="${quiz.id}">Delete Quiz</button>
                </div>
            `;
            quizzesList.appendChild(quizItem);
        });
        
        // Add delete functionality
        document.querySelectorAll('.delete-quiz').forEach(btn => {
            btn.addEventListener('click', () => {
                const quizId = btn.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this quiz?')) {
                    quizzes = quizzes.filter(q => q.id !== quizId);
                    localStorage.setItem('quizzes', JSON.stringify(quizzes));
                    displayQuizzes();
                }
            });
        });
        
        // Add view results functionality
        document.querySelectorAll('.view-results').forEach(btn => {
            btn.addEventListener('click', () => {
                const quizId = btn.getAttribute('data-id');
                displayQuizResults(quizId);
            });
        });
    }
    
    // Display results for a specific quiz
    function displayQuizResults(quizId) {
        const quiz = quizzes.find(q => q.id === quizId);
        if (!quiz) return;
        
        const quizResults = studentResults.filter(r => r.quizId === quizId);
        
        resultsList.innerHTML = `
            <h3>Results for: ${quiz.title}</h3>
            ${quizResults.length === 0 ? 
                '<p>No results available for this quiz yet.</p>' : 
                `<table class="results-table">
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Score</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${quizResults.map(result => `
                            <tr>
                                <td>${result.studentName}</td>
                                <td>${result.studentEmail}</td>
                                <td>${result.studentPhone}</td>
                                <td>${result.score}/${result.totalQuestions}</td>
                                <td>${new Date(result.timestamp).toLocaleDateString()}</td>
                                <td>
                                    <button class="view-details secondary" data-id="${result.id}">Details</button>
                                    <button class="download-result success" data-id="${result.id}">Download</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <button id="download-all-results" class="success" data-id="${quizId}">Download All Results</button>
                <button id="back-to-results" class="secondary">Back to Results</button>`
            }
        `;
        
        // Add event listeners for detail buttons
        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', () => {
                const resultId = btn.getAttribute('data-id');
                viewResultDetails(resultId);
            });
        });
        
        // Add event listeners for download buttons
        document.querySelectorAll('.download-result').forEach(btn => {
            btn.addEventListener('click', () => {
                const resultId = btn.getAttribute('data-id');
                downloadResult(resultId);
            });
        });
        
        // Add event listener for download all results
        const downloadAllBtn = document.getElementById('download-all-results');
        if (downloadAllBtn) {
            downloadAllBtn.addEventListener('click', () => {
                downloadAllResults(quizId);
            });
        }
        
        // Add event listener for back button
        const backBtn = document.getElementById('back-to-results');
        if (backBtn) {
            backBtn.addEventListener('click', displayResults);
        }
    }
    
    // View detailed result
    function viewResultDetails(resultId) {
        const result = studentResults.find(r => r.id === resultId);
        if (!result) return;
        
        const quiz = quizzes.find(q => q.id === result.quizId);
        if (!quiz) return;
        
        resultsList.innerHTML = `
            <h3>Detailed Results for ${result.studentName}</h3>
            <p><strong>Quiz:</strong> ${quiz.title}</p>
            <p><strong>Email:</strong> ${result.studentEmail}</p>
            <p><strong>Phone:</strong> ${result.studentPhone}</p>
            <p><strong>Score:</strong> ${result.score}/${result.totalQuestions}</p>
            <p><strong>Date:</strong> ${new Date(result.timestamp).toLocaleString()}</p>
            
            <h4>Question Review:</h4>
            ${quiz.questions.map((question, index) => {
                const isCorrect = result.answers[index] === question.correctAnswer;
                const userAnswer = result.answers[index] === -1 ? 
                    'Not answered' : 
                    question.options[result.answers[index]];
                const correctAnswer = question.options[question.correctAnswer];
                
                return `
                    <div class="question-review ${isCorrect ? 'correct' : 'incorrect'}">
                        <p><strong>Question ${index + 1}:</strong> ${question.text}</p>
                        <p><strong>Your answer:</strong> ${userAnswer}</p>
                        <p><strong>Correct answer:</strong> ${correctAnswer}</p>
                    </div>
                `;
            }).join('')}
            
            <button id="back-to-quiz-results" class="secondary">Back to Results</button>
        `;
        
        // Add event listener for back button
        document.getElementById('back-to-quiz-results').addEventListener('click', () => {
            displayQuizResults(result.quizId);
        });
    }
    
    // Download individual result
    function downloadResult(resultId) {
        const result = studentResults.find(r => r.id === resultId);
        if (!result) return;
        
        const quiz = quizzes.find(q => q.id === result.quizId);
        if (!quiz) return;
        
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Quiz Master - Individual Result Report\r\n\r\n";
        csvContent += `Student Name,${result.studentName}\r\n`;
        csvContent += `Email,${result.studentEmail}\r\n`;
        csvContent += `Phone,${result.studentPhone}\r\n`;
        csvContent += `Quiz,${quiz.title}\r\n`;
        csvContent += `Score,${result.score}/${result.totalQuestions}\r\n`;
        csvContent += `Date,${new Date(result.timestamp).toLocaleString()}\r\n\r\n`;
        csvContent += "Question Details\r\n";
        csvContent += "Question,Your Answer,Correct Answer,Status\r\n";
        
        quiz.questions.forEach((question, index) => {
            const isCorrect = result.answers[index] === question.correctAnswer;
            const userAnswer = result.answers[index] === -1 ? 
                'Not answered' : 
                question.options[result.answers[index]];
            const correctAnswer = question.options[question.correctAnswer];
            const status = isCorrect ? 'Correct' : 'Incorrect';
            
            csvContent += `"${question.text}","${userAnswer}","${correctAnswer}","${status}"\r\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `quiz_result_${result.studentName}_${quiz.title}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Download all results for a quiz
    function downloadAllResults(quizId) {
        const quiz = quizzes.find(q => q.id === quizId);
        if (!quiz) return;
        
        const quizResults = studentResults.filter(r => r.quizId === quizId);
        if (quizResults.length === 0) return;
        
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Quiz Master - Results Report\r\n\r\n";
        csvContent += `Quiz,${quiz.title}\r\n`;
        csvContent += `Total Participants,${quizResults.length}\r\n`;
        csvContent += `Report Generated,${new Date().toLocaleString()}\r\n\r\n`;
        csvContent += "Participant Results\r\n";
        csvContent += "Name,Email,Phone,Score,Date\r\n";
        
        quizResults.forEach(result => {
            csvContent += `"${result.studentName}","${result.studentEmail}","${result.studentPhone}",${result.score}/${result.totalQuestions},"${new Date(result.timestamp).toLocaleString()}"\r\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `quiz_results_${quiz.title}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Display all results
    function displayResults() {
        if (studentResults.length === 0) {
            resultsList.innerHTML = '<p>No results available yet.</p>';
            return;
        }
        
        // Group results by quiz
        const resultsByQuiz = {};
        studentResults.forEach(result => {
            if (!resultsByQuiz[result.quizId]) {
                resultsByQuiz[result.quizId] = [];
            }
            resultsByQuiz[result.quizId].push(result);
        });
        
        resultsList.innerHTML = '<h3>All Quiz Results</h3>';
        
        Object.keys(resultsByQuiz).forEach(quizId => {
            const quiz = quizzes.find(q => q.id === quizId);
            if (!quiz) return;
            
            const quizResults = resultsByQuiz[quizId];
            
            resultsList.innerHTML += `
                <div class="quiz-item">
                    <div>
                        <h4>${quiz.title}</h4>
                        <p>Participants: ${quizResults.length}</p>
                        <p>Passkey: ${quiz.passkey}</p>
                    </div>
                    <div class="quiz-actions">
                        <button class="view-results" data-id="${quizId}">View Results</button>
                    </div>
                </div>
            `;
        });
        
        // Add event listeners for view results buttons
        document.querySelectorAll('.view-results').forEach(btn => {
            btn.addEventListener('click', () => {
                const quizId = btn.getAttribute('data-id');
                displayQuizResults(quizId);
            });
        });
    }
    
    // Student Panel Functionality
    
    // Start quiz
    startQuizBtn.addEventListener('click', () => {
        const studentName = document.getElementById('student-name').value.trim();
        const studentPhone = document.getElementById('student-phone').value.trim();
        const studentEmail = document.getElementById('student-email').value.trim();
        const passkey = document.getElementById('quiz-passkey').value;
        
        if (!studentName) {
            alert('Please enter your name');
            return;
        }
        
        if (!studentPhone) {
            alert('Please enter your phone number');
            return;
        }
        
        if (!studentEmail) {
            alert('Please enter your email address');
            return;
        }
        
        if (!passkey) {
            alert('Please enter the quiz passkey');
            return;
        }
        
        // Find quiz by passkey
        currentQuiz = quizzes.find(q => q.passkey === passkey);
        
        if (!currentQuiz) {
            alert('Invalid passkey. Please check and try again.');
            return;
        }
        
        // Save student info
        currentStudentInfo = {
            name: studentName,
            phone: studentPhone,
            email: studentEmail
        };
        
        // Initialize student answers
        studentAnswers = new Array(currentQuiz.questions.length).fill(-1);
        
        // Display quiz
        quizTitleDisplay.textContent = currentQuiz.title;
        quizDescriptionDisplay.textContent = currentQuiz.description;
        
        // Show quiz interface
        studentLogin.style.display = 'none';
        quizInterface.style.display = 'block';
        
        // Display first question
        displayQuestion(0);
    });
    
    // Display question
    function displayQuestion(index) {
        questionsDisplay.innerHTML = '';
        currentQuestionIndex = index;
        
        const question = currentQuiz.questions[index];
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-card card';
        questionDiv.innerHTML = `
            <h3>Question ${index + 1} of ${currentQuiz.questions.length}</h3>
            <p>${question.text}</p>
            <div class="options">
                ${question.options.map((option, optIndex) => `
                    <div class="option ${studentAnswers[index] === optIndex ? 'selected' : ''}" data-index="${optIndex}">
                        ${option}
                    </div>
                `).join('')}
            </div>
        `;
        questionsDisplay.appendChild(questionDiv);
        
        // Add option selection
        questionDiv.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', () => {
                // Deselect all options
                questionDiv.querySelectorAll('.option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                
                // Select clicked option
                option.classList.add('selected');
                studentAnswers[index] = parseInt(option.getAttribute('data-index'));
            });
        });
        
        // Update navigation buttons
        prevQuestionBtn.disabled = index === 0;
        nextQuestionBtn.disabled = index === currentQuiz.questions.length - 1;
    }
    
    // Navigation between questions
    prevQuestionBtn.addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            displayQuestion(currentQuestionIndex - 1);
        }
    });
    
    nextQuestionBtn.addEventListener('click', () => {
        if (currentQuestionIndex < currentQuiz.questions.length - 1) {
            displayQuestion(currentQuestionIndex + 1);
        }
    });
    
    // Submit quiz
    submitQuizBtn.addEventListener('click', () => {
        // Check if all questions are answered
        const unanswered = studentAnswers.some(answer => answer === -1);
        
        if (unanswered) {
            if (!confirm('You have unanswered questions. Are you sure you want to submit?')) {
                return;
            }
        }
        
        // Calculate score
        let score = 0;
        currentQuiz.questions.forEach((question, index) => {
            if (studentAnswers[index] === question.correctAnswer) {
                score++;
            }
        });
        
        // Save result
        const result = {
            id: Date.now().toString(),
            quizId: currentQuiz.id,
            studentName: currentStudentInfo.name,
            studentEmail: currentStudentInfo.email,
            studentPhone: currentStudentInfo.phone,
            score: score,
            totalQuestions: currentQuiz.questions.length,
            answers: [...studentAnswers],
            timestamp: new Date().toISOString()
        };
        
        studentResults.push(result);
        localStorage.setItem('studentResults', JSON.stringify(studentResults));
        
        // Display results
        displayStudentResults(score);
    });
    
    // Display student results
    function displayStudentResults(score) {
        quizInterface.style.display = 'none';
        resultsDisplay.style.display = 'block';
        resultsDisplay.innerHTML = '';
        
        const resultsDiv = document.createElement('div');
        resultsDiv.className = 'results card';
        resultsDiv.innerHTML = `
            <h2>Quiz Results</h2>
            <p>Student: ${currentStudentInfo.name}</p>
            <p>Email: ${currentStudentInfo.email}</p>
            <p>Phone: ${currentStudentInfo.phone}</p>
            <p>Quiz: ${currentQuiz.title}</p>
            <div class="score">${score} / ${currentQuiz.questions.length}</div>
            <h3>Question Review</h3>
        `;
        
        // Add question review
        currentQuiz.questions.forEach((question, index) => {
            const isCorrect = studentAnswers[index] === question.correctAnswer;
            const userAnswer = studentAnswers[index] === -1 ? 'Not answered' : question.options[studentAnswers[index]];
            const correctAnswer = question.options[question.correctAnswer];
            
            resultsDiv.innerHTML += `
                <div class="question-review ${isCorrect ? 'correct' : 'incorrect'}">
                    <p><strong>Question ${index + 1}:</strong> ${question.text}</p>
                    <p><strong>Your answer:</strong> ${userAnswer}</p>
                    <p><strong>Correct answer:</strong> ${correctAnswer}</p>
                </div>
            `;
        });
        
        resultsDiv.innerHTML += `
            <button id="take-another-quiz">Take Another Quiz</button>
        `;
        
        resultsDisplay.appendChild(resultsDiv);
        
        // Add event listener for "Take Another Quiz" button
        document.getElementById('take-another-quiz').addEventListener('click', () => {
            // Reset student panel
            document.getElementById('student-name').value = '';
            document.getElementById('student-phone').value = '';
            document.getElementById('student-email').value = '';
            document.getElementById('quiz-passkey').value = '';
            studentAnswers = [];
            currentQuiz = null;
            currentStudentInfo = {};
            
            // Show login form
            resultsDisplay.style.display = 'none';
            studentLogin.style.display = 'block';
        });
    }
    
    // Initialize the app
    function init() {
        // Check if admin is already authenticated
        if (isAdminAuthenticated()) {
            navBtns.forEach(b => {
                if (b.getAttribute('data-tab') === 'admin-panel') {
                    b.classList.add('active');
                }
                if (b.getAttribute('data-tab') === 'admin-login') {
                    b.classList.remove('active');
                }
            });
            tabContents.forEach(content => {
                if (content.id === 'admin-panel') {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
            displayQuizzes();
            displayResults();
        }
    }
    
    // Run initialization when DOM is loaded
    document.addEventListener('DOMContentLoaded', init);
