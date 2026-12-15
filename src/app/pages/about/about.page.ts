import { ModalController } from '@ionic/angular/lazy';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

@Component({
    selector: 'app-about',
    templateUrl: './about.page.html',
    styleUrls: ['./about.page.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AboutPage implements OnInit {
  private static readonly TAG = 'AboutPage';

  public appVersionNumber: string;
  public appVersionCode: string | number;

  public constructor(private modalController: ModalController) {}

  public async ngOnInit(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      const info = await App.getInfo();
      this.appVersionNumber = info.version;
      this.appVersionCode = info.build;
    } else {
      console.warn(AboutPage.TAG, 'Not running on a device');
      this.appVersionNumber = '0.0.0';
      this.appVersionCode = '0';
    }
  }
}
