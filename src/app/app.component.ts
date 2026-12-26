import {
  DataRepositoryService,
  lsKeyAutoflipTime,
  lsKeyUserLanguage,
} from './services/data-repository.service';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';

interface SideMenuEntry {
  textKey: string;
  iconName?: string;
  iconSrc?: string;
  link: string;
}

@Component({
    selector: 'app-root',
    templateUrl: 'app.component.html',
    styleUrls: ['app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent implements OnInit {
  private static readonly TAG = 'AppComponent';

  public sideMenuEntries: SideMenuEntry[] = [
    {
      textKey: 'MENU.ENTRIES.home',
      link: '/home',
      iconName: 'home-outline',
    },
    {
      textKey: 'MENU.ENTRIES.deck',
      link: '/deck',
      iconName: 'layers-outline',
    },
    {
      textKey: 'MENU.ENTRIES.instructions',
      link: '/instructions',
      iconName: 'book-outline',
    },
    {
      textKey: 'MENU.ENTRIES.settings',
      link: '/settings',
      iconName: 'settings-outline',
    },
    {
      textKey: 'MENU.ENTRIES.about',
      link: '/about',
      iconName: 'information-circle-outline',
    },
    // {
    //   textKey: 'Sandbox',
    //   link: '/sandbox',
    //   iconName: 'flask'
    // }
  ];

  public constructor(
    private repo: DataRepositoryService,
    private translate: TranslateService
  ) {}

  public async ngOnInit(): Promise<void> {
    // The toolbar under the status bar is navy in light and dark mode, so the status bar
    // icons must always be light. The navigation bar keeps following the device appearance.
    if (Capacitor.isNativePlatform()) {
      await SystemBars.setStyle({
        style: SystemBarsStyle.Dark,
        bar: SystemBarType.StatusBar,
      });
    }

    // Configure ngx-translate
    // The fallback language ('es') is configured in AppModule (provideTranslateService)
    try {
      const userLanguage = (
        await this.repo.localStorageCheck(lsKeyUserLanguage)
      ).value;

      if (userLanguage) {
        await firstValueFrom(this.translate.use(userLanguage));
      } else {
        await firstValueFrom(
          this.translate.use(this.translate.getBrowserLang())
        );
      }
    } catch (e) {
      console.error(AppComponent.TAG, 'error loading browser language', e);
    }

    await this.loadFactoryDefaults();
  }

  private async loadFactoryDefaults(): Promise<void> {
    if (!(await this.repo.localStorageCheck(lsKeyAutoflipTime)).value) {
      await this.repo.localStorageSet(lsKeyAutoflipTime, '5');
    }
  }
}
