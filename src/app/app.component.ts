import { Component, computed, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TimerDto } from './dto/timerdto';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, DatePipe, NgClass, CommonModule],
  providers: [DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'baby-timer';
  currentDuration: TimerDto | null = null;
  counterTime: TimerDto[] = [];
  contractionCounter = signal<TimerDto[]>([]);
  sortedContractionCounter = computed(() =>
    [...this.contractionCounter()].sort(
      (a, b) =>
        new Date(b.StartTime).getTime() - new Date(a.StartTime).getTime()
    )
  );

  ngOnInit(): void {
    if (localStorage.getItem('counterList') !== null) {
      const counterList: TimerDto[] = JSON.parse(
        localStorage.getItem('counterList')!
      );
      this.counterTime = counterList;
      this.contractionCounter.set(this.counterTime);
    }
  }
  babyCounting() {
    if (this.currentDuration == null) {
      this.currentDuration = {
        StartTime: new Date(),
        EndTime: null,
        duration: '',
      };
      this.start();
    } else if (
      this.currentDuration != null &&
      this.currentDuration.EndTime == null
    ) {
      this.currentDuration.EndTime = new Date();
      this.stop();
      const startTime = this.currentDuration.StartTime.getTime();
      const endTime = this.currentDuration.EndTime.getTime();
      const differenceMs = endTime - startTime;
      const differenceSeconds = Math.floor(differenceMs / 1000);
      this.currentDuration.duration = differenceSeconds.toString();
      this.counterTime.push(this.currentDuration);
      this.contractionCounter.set([...this.counterTime]);
      localStorage.setItem('counterList', JSON.stringify(this.counterTime));
      this.currentDuration = null;
    }
  }

  clearCache() {
    if (localStorage.getItem('counterList') !== null) {
      if (window.confirm('Are you sure you want to delete the existing log?')) {
        localStorage.removeItem('counterList');
        this.counterTime = [];
        this.contractionCounter.set(this.counterTime);
      }
    }
  }

  removeTime(time: TimerDto) {
    const index: number = this.counterTime.indexOf(time);
    if (index > -1) {
      this.counterTime.splice(index, 1);
      localStorage.setItem('counterList', JSON.stringify(this.counterTime));
      this.contractionCounter.set(this.counterTime);
    }
  }

  isCache() {
    return localStorage.getItem('counterList') !== null;
  }

  isTimeRunning = false;
  private subscription: Subscription | null = null;
  elapsedSeconds = 0;
  start(): void {
    if (!this.isTimeRunning) {
      this.isTimeRunning = true;
      this.subscription = interval(1000).subscribe(() => {
        if (
          this.currentDuration !== null &&
          this.currentDuration.StartTime !== null
        ) {
          const now = Date.now();
          const elapsedMilliseconds =
            now - this.currentDuration.StartTime.getTime();
          this.elapsedSeconds = Math.floor(elapsedMilliseconds / 1000);
        }
      });
    }
  }

  stop(): void {
    if (this.isTimeRunning) {
      this.isTimeRunning = false;
      this.elapsedSeconds = 0;
      if (this.subscription) {
        this.subscription.unsubscribe();
      }
    }
  }
}
