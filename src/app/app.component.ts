import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TimerDto } from './dto/timerdto';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, DatePipe],
  providers:[DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'baby-timer';
  currentDuration:TimerDto|null = null;
  counterTime:TimerDto[] = [];

  babyCounting(){
    if(this.currentDuration == null){
      this.currentDuration = {
        StartTime: new Date(),
        EndTime: null,
        duration:'',
      }
    }
    else if(this.currentDuration!=null && this.currentDuration.EndTime==null){
      this.currentDuration.EndTime = new Date();
      const startTime = this.currentDuration.StartTime.getTime();
      const endTime = this.currentDuration.EndTime.getTime();
      const differenceMs = endTime - startTime;
      const differenceSeconds = Math.floor(differenceMs /1000);
      this.currentDuration.duration = differenceSeconds.toString();
      this.counterTime.push(this.currentDuration);
      this.currentDuration = null;
    }
  }

}
