const successSound = document.getElementById("successSound");

const notificationSound = document.getElementById("notificationSound");
let habits = JSON.parse(localStorage.getItem("habits")) || [];

const habitInput = document.getElementById("habitInput");
const habitTable = document.getElementById("habitTable");
const completedCount = document.getElementById("completedCount");
const activeCount = document.getElementById("activeCount");
const productivityScore = document.getElementById("productivityScore");
const longestStreak = document.getElementById("longestStreak");
const totalCompletions = document.getElementById("totalCompletions");
const bestHabit = document.getElementById("bestHabit");
const aiSuggestion = document.getElementById("aiSuggestion");
const calendarDays = document.getElementById("calendarDays");
const searchInput = document.getElementById("searchInput");

// LOAD SAVED DATA
window.onload = function () {
    renderHabits();
};

// ADD HABIT
function addHabit() {			

    let habitName = habitInput.value.trim();

    if (habitName === "") {
        alert("Enter a habit");
        return;
    }

    let habit = {
        name: habitName,
        streak: 0,
        completed: false,
        lastCompleted: "-",
        lastCompletedDate: ""
    };

    habits.push(habit);

    saveHabits();

    renderHabits();

    habitInput.value = "";
}

// SAVE DATA
function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

// RENDER TABLE
function renderHabits() {

    habitTable.innerHTML = "";

    let completedToday = 0;
    let totalDone = 0;

    let filteredHabits = habits.filter(habit =>
    habit.name.toLowerCase().includes(searchInput.value.toLowerCase())
);

filteredHabits.forEach((habit, index) => {

        let row = document.createElement("tr");

        // HABIT NAME
        let habitCell = document.createElement("td");
        habitCell.innerText = habit.name;

        // STREAK
        let streakCell = document.createElement("td");
        streakCell.innerText = habit.streak + " 🔥";

        // TIME
        let timeCell = document.createElement("td");
        timeCell.innerText = habit.lastCompleted;

        // STATUS
        let statusCell = document.createElement("td");

        if (habit.completed) {
        totalDone += habit.streak;
            statusCell.innerText = "🔥 On Track";
            completedToday++;
        } else {
            statusCell.innerText = "❌ Missed";
        }

        // ACTION
        let actionCell = document.createElement("td");

        // DONE BUTTON
        let doneBtn = document.createElement("button");

        doneBtn.innerText = "✅";

        doneBtn.classList.add("done-btn");

        doneBtn.onclick = function () {

            let today = new Date().toDateString();

            // prevent multiple clicks same day
            if (habit.lastCompletedDate === today) {

                alert("Already completed today!");

                return;
            }

            habit.completed = true;

            habit.streak++;

            habit.lastCompleted = new Date().toLocaleString();

            habit.lastCompletedDate = today;

            saveHabits();

            renderHabits();
showNotification("✅ Habit Completed!");
successSound.play();
        };

        // DELETE BUTTON
        let deleteBtn = document.createElement("button");

        deleteBtn.innerText = "❌";

        deleteBtn.classList.add("delete-btn");

        deleteBtn.onclick = function () {

            habits.splice(index, 1);

            saveHabits();

            renderHabits();
showNotification("❌ Habit Deleted!");
        };

        actionCell.appendChild(doneBtn);

        actionCell.appendChild(deleteBtn);

        row.appendChild(habitCell);
        row.appendChild(streakCell);
        row.appendChild(timeCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        habitTable.appendChild(row);
    });

    completedCount.innerText = completedToday;

    activeCount.innerText = habits.length;
   let score = 0;

if(habits.length > 0){

    score = Math.round((completedToday / habits.length) * 100);
}

productivityScore.innerText = score + "%";
let bestStreak = 0;
let bestHabitName = "None";

habits.forEach(habit => {

    if(habit.streak > bestStreak){

    bestStreak = habit.streak;

    bestHabitName = habit.name;
}
});

longestStreak.innerText = bestStreak + " 🔥";
totalCompletions.innerText = totalDone;
bestHabit.innerText = bestHabitName;
updateChart();
updateBadges();
updateCalendar();
updateAISuggestions();
} 

// DARK MODE TOGGLE

const themeToggle = document.getElementById("themeToggle");

themeToggle.onclick = function () {

    document.body.classList.toggle("light-mode");

    // Change button text
    if(document.body.classList.contains("light-mode")){

        themeToggle.innerText = "☀️ Light Mode";

    }else{

        themeToggle.innerText = "🌙 Dark Mode";
    }
};
// CHART

let chart;

function updateChart(){

    const ctx = document.getElementById("habitChart");

    const labels = habits.map(habit => habit.name);

    const streakData = habits.map(habit => habit.streak);

    // destroy old chart
    if(chart){
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{
                label: "Habit Streak",

                data: streakData
            }]
        }
    });
}
// LIVE SEARCH

searchInput.addEventListener("input", function(){

    renderHabits();

});
// ACHIEVEMENTS

function updateBadges(){

    const badges = document.getElementById("badges");

    badges.innerHTML = "";

    habits.forEach(habit => {

        // BRONZE
        if(habit.streak >= 3){

    let badge = document.createElement("div");

    badge.classList.add("badge","bronze");

    badge.innerText = "🥉 Bronze - " + habit.name;

    badges.appendChild(badge);

    // SHOW ONLY ONCE
    if(!habit.bronzeShown){

        showNotification("🏆 Bronze Badge Unlocked!");
notificationSound.play();

        habit.bronzeShown = true;

        saveHabits();
    }
}
        // SILVER
        if(habit.streak >= 7){

    let badge = document.createElement("div");

    badge.classList.add("badge","silver");

    badge.innerText = "🥈 Silver - " + habit.name;

    badges.appendChild(badge);

    if(!habit.silverShown){

        showNotification("🥈 Silver Badge Unlocked!");
notificationSound.play();

        habit.silverShown = true;

        saveHabits();
    }
}
        // GOLD
        if(habit.streak >= 30){

    let badge = document.createElement("div");

    badge.classList.add("badge","gold");

    badge.innerText = "🥇 Gold - " + habit.name;

    badges.appendChild(badge);

    if(!habit.goldShown){

        showNotification("🥇 Gold Badge Unlocked!");
notificationSound.play();

        habit.goldShown = true;

        saveHabits();
    }
}
    });
}
// SHOW NOTIFICATION

function showNotification(message){

    const notification = document.getElementById("notification");

    notification.innerText = message;

    notification.classList.add("show");

    setTimeout(() => {

        notification.classList.remove("show");

    },2000);
}
// DYNAMIC CALENDAR

function updateCalendar(){

    calendarDays.innerHTML = "";

    const weekDays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

    const today = new Date().getDay();

    weekDays.forEach((day,index)=>{

        const dayBox = document.createElement("div");

        dayBox.classList.add("day");

        dayBox.innerText = day;

        // CURRENT DAY
        if(index === today){

            dayBox.classList.add("current");
        }

        calendarDays.appendChild(dayBox);
    });
}
// CHANGE THEME

function changeTheme(color){

    // BLUE
    if(color === "blue"){

        document.body.style.background =
        "linear-gradient(135deg,#0f172a,#1e3a8a,#2563eb)";
    }

    // PURPLE
    if(color === "purple"){

        document.body.style.background =
        "linear-gradient(135deg,#2e1065,#6b21a8,#a855f7)";
    }

    // GREEN
    if(color === "green"){

        document.body.style.background =
        "linear-gradient(135deg,#052e16,#166534,#22c55e)";
    }

    // RED
    if(color === "red"){

        document.body.style.background =
        "linear-gradient(135deg,#450a0a,#991b1b,#ef4444)";
    }

    // DEFAULT
    if(color === "default"){

        document.body.style.background =
        "linear-gradient(135deg,#0f172a,#1e293b,#334155)";
    }
}
// AI SUGGESTIONS

function updateAISuggestions(){

    if(habits.length === 0){

        aiSuggestion.innerText =
        "Start adding habits to get suggestions!";

        return;
    }

    let highest = 0;

    let lowest = 999;

    let bestHabitName = "";

    let weakHabitName = "";

    habits.forEach(habit => {

        // BEST HABIT
        if(habit.streak > highest){

            highest = habit.streak;

            bestHabitName = habit.name;
        }

        // WEAK HABIT
        if(habit.streak < lowest){

            lowest = habit.streak;

            weakHabitName = habit.name;
        }
    });

    // AI MESSAGE
    if(highest >= 7){

        aiSuggestion.innerText =
        "🔥 Amazing consistency in " + bestHabitName + "!";
    }

    else if(lowest <= 1){

        aiSuggestion.innerText =
        "⚠️ Try focusing more on " + weakHabitName + ".";
    }

    else{

        aiSuggestion.innerText =
        "💡 You're building strong habits consistently!";
    }
}